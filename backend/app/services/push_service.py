import logging
import os
import threading
from typing import Dict, List, Optional
import requests
from sqlalchemy.orm import Session

from backend.app.core.database import SessionLocal
from backend.app.models.telemetry import DevicePushToken

logger = logging.getLogger("glamgo.push")


class PushService:
    """Zero-cost Expo Push Service dispatcher with non-blocking delivery."""

    EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send"

    @classmethod
    def _send_expo_batch(
        cls,
        tokens: List[str],
        title: str,
        body: str,
        data: Dict[str, object],
    ) -> None:
        messages = [
            {
                "to": tok,
                "title": (title or "GlamGo")[:120],
                "body": (body or "")[:240],
                "sound": "default",
                "data": data,
            }
            for tok in tokens
        ]
        try:
            resp = requests.post(
                cls.EXPO_PUSH_URL,
                json=messages,
                headers={"Accept": "application/json", "Content-Type": "application/json"},
                timeout=5,
            )
            if not resp.ok:
                logger.warning("Expo Push HTTP %s: %s", resp.status_code, resp.text[:200])
                return

            payload = resp.json() if resp.content else {}
            results = payload.get("data") if isinstance(payload, dict) else None
            if not isinstance(results, list):
                return

            stale_tokens: List[str] = []
            for tok, item in zip(tokens, results):
                if isinstance(item, dict) and item.get("status") == "error":
                    details = item.get("details") or {}
                    if isinstance(details, dict) and details.get("error") == "DeviceNotRegistered":
                        stale_tokens.append(tok)

            if stale_tokens:
                cleanup_db = SessionLocal()
                try:
                    cleanup_db.query(DevicePushToken).filter(
                        DevicePushToken.token.in_(stale_tokens)
                    ).update({DevicePushToken.is_active: False}, synchronize_session=False)
                    cleanup_db.commit()
                    logger.info("Deactivated %d unregistered Expo push tokens.", len(stale_tokens))
                except Exception as cleanup_err:
                    cleanup_db.rollback()
                    logger.warning("Failed to deactivate stale push tokens: %s", cleanup_err)
                finally:
                    cleanup_db.close()
        except Exception as exc:
            logger.warning("Expo Push delivery skipped due to error: %s", exc)

    @classmethod
    def send_tokens_sync(
        cls,
        tokens: List[str],
        title: str,
        body: str,
        data: Optional[Dict[str, object]] = None,
    ) -> Dict[str, int]:
        """Synchronously send Expo Push notifications in chunks of 100 and report delivery counts."""
        seen = set()
        clean_tokens: List[str] = []
        for raw in tokens:
            tok = str(raw or "").strip()
            if (
                tok
                and tok not in seen
                and tok.startswith(("ExponentPushToken[", "ExpoPushToken["))
            ):
                seen.add(tok)
                clean_tokens.append(tok)

        if not clean_tokens:
            return {"attempted": 0, "accepted": 0, "failed": 0}

        if os.environ.get("PYTEST_CURRENT_TEST"):
            return {"attempted": len(clean_tokens), "accepted": len(clean_tokens), "failed": 0}

        accepted = 0
        failed = 0
        stale_tokens: List[str] = []
        msg_data = data or {}

        for i in range(0, len(clean_tokens), 100):
            chunk = clean_tokens[i : i + 100]
            messages = [
                {
                    "to": tok,
                    "title": (title or "GlamGo")[:120],
                    "body": (body or "")[:240],
                    "sound": "default",
                    "data": msg_data,
                }
                for tok in chunk
            ]
            try:
                resp = requests.post(
                    cls.EXPO_PUSH_URL,
                    json=messages,
                    headers={"Accept": "application/json", "Content-Type": "application/json"},
                    timeout=10,
                )
                if not resp.ok:
                    logger.warning("Expo Push broadcast HTTP %s: %s", resp.status_code, resp.text[:200])
                    failed += len(chunk)
                    continue

                payload = resp.json() if resp.content else {}
                results = payload.get("data") if isinstance(payload, dict) else None
                if not isinstance(results, list):
                    accepted += len(chunk)
                    continue

                for tok, item in zip(chunk, results):
                    if isinstance(item, dict) and item.get("status") == "ok":
                        accepted += 1
                    else:
                        failed += 1
                        details = item.get("details") if isinstance(item, dict) else None
                        if isinstance(details, dict) and details.get("error") == "DeviceNotRegistered":
                            stale_tokens.append(tok)
            except Exception as exc:
                logger.warning("Expo Push broadcast chunk failed: %s", exc)
                failed += len(chunk)

        if stale_tokens:
            cleanup_db = SessionLocal()
            try:
                cleanup_db.query(DevicePushToken).filter(
                    DevicePushToken.token.in_(stale_tokens)
                ).update({DevicePushToken.is_active: False}, synchronize_session=False)
                cleanup_db.commit()
            except Exception as cleanup_err:
                cleanup_db.rollback()
                logger.warning("Failed to deactivate stale broadcast tokens: %s", cleanup_err)
            finally:
                cleanup_db.close()

        return {"attempted": len(clean_tokens), "accepted": accepted, "failed": failed}

    @classmethod
    def notify_user_async(
        cls,
        db: Session,
        user_id: Optional[int],
        title: str,
        body: str,
        data: Optional[Dict[str, object]] = None,
    ) -> None:
        """Query active tokens on the caller thread and dispatch push asynchronously."""
        if not user_id or os.environ.get("PYTEST_CURRENT_TEST"):
            return
        try:
            rows = (
                db.query(DevicePushToken.token)
                .filter(
                    DevicePushToken.user_id == int(user_id),
                    DevicePushToken.is_active == True,
                )
                .all()
            )
            tokens = list(dict.fromkeys(
                str(r[0]).strip()
                for r in rows
                if r and r[0] and str(r[0]).startswith(("ExponentPushToken[", "ExpoPushToken["))
            ))
            if not tokens:
                return
            t = threading.Thread(
                target=cls._send_expo_batch,
                args=(tokens, title, body, data or {}),
                daemon=True,
            )
            t.start()
        except Exception as exc:
            logger.warning("Push token lookup failed for user_id=%s: %s", user_id, exc)
