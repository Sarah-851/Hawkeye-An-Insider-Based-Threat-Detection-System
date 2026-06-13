import os
from dotenv import load_dotenv

load_dotenv()

BACKEND_URL = os.getenv("BACKEND_URL")
API_KEY = os.getenv("AGENT_API_KEY")
COMPANY_DOMAIN = os.getenv("COMPANY_DOMAIN")
EMPLOYEE_ID = "TEST_EMP_01"