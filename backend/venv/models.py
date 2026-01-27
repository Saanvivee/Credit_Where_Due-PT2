from sqlalchemy import Column, Integer, String, Float, ForeignKey
from database import Base

class MSME(Base):
    __tablename__ = "msmes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    sector = Column(String, nullable=False)
    ward = Column(String, nullable=False)

class MonthlyFinance(Base):
    __tablename__ = "monthly_finance"

    id = Column(Integer, primary_key=True, index=True)
    msme_id = Column(Integer, ForeignKey("msmes.id"))
    income = Column(Float, nullable=False)
    expense = Column(Float, nullable=False)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    role = Column(String)  # msme | bank | govt
    name = Column(String)
    organization = Column(String, nullable=True)

class MSMEProfile(Base):
    __tablename__ = "msme_profiles"

    id = Column(Integer, primary_key=True)
    user_id = Column(Integer)

    business_name = Column(String)
    sector = Column(String)
    ward = Column(String)
    business_age = Column(Integer)

    loan_required = Column(Float)
    loan_reason = Column(String)

    credit_score = Column(Integer)
    risk_band = Column(String)



