
from datetime import datetime

from pydantic import BaseModel, Field, HttpUrl


class URLScanRequest(BaseModel):
    url: HttpUrl


class MessageScanRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class UPIScanRequest(BaseModel):
    upi_id: str = Field(min_length=3, max_length=100)


class PaymentScanRequest(BaseModel):
    payee: str = Field(min_length=1, max_length=200)
    amount: float = Field(gt=0)
    time: datetime
    is_new_payee: bool
