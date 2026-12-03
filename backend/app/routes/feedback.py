
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.scan import ScanFeedback

router = APIRouter()


@router.post("/feedback")
def submit_feedback(data: dict, db: Session = Depends(get_db)):

    scanned_input = data.get("scanned_input")
    verdict = data.get("verdict")
    rating = data.get("rating")
    comment = data.get("comment", "")

    if not scanned_input or not verdict or rating is None:
        raise HTTPException(
            status_code=400,
            detail="Scanned input, verdict and rating are required."
        )

    try:
        rating = int(rating)
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail="Rating must be a number.")

    if rating < 1 or rating > 5:
        raise HTTPException(status_code=400, detail="Rating must be between 1 and 5.")

    feedback = ScanFeedback(
        scanned_input=scanned_input,
        verdict=verdict,
        rating=rating,
        comment=comment
    )

    db.add(feedback)
    db.commit()
    db.refresh(feedback)

    return {
        "message": "Feedback submitted successfully!",
        "feedback_id": feedback.id
    }
