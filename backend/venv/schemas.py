from pydantic import BaseModel

class MSMECreate(BaseModel):
    name: str
    sector: str
    ward: str

class FinanceCreate(BaseModel):
    msme_id: int
    income: float
    expense: float
