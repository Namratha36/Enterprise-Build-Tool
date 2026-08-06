import google.generativeai as genai
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

# Configure Gemini AI
if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-2.5-flash')
else:
    model = None

async def query_gemini(prompt: str) -> str:
    """
    Sends a query to Gemini API and returns the response.
    Returns a graceful error message if the API key is not configured.
    """
    if not model:
        logger.warning("Gemini API key is not configured.")
        return "AI Copilot is currently offline (API key missing). Please configure GEMINI_API_KEY."
    
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Error querying Gemini AI: {e}")
        return f"AI Copilot encountered an error: {str(e)}"

async def explain_mismatch(invoice_number: str, mismatch_reason: str, amount: float) -> str:
    """
    Generates an explanation for a reconciliation mismatch.
    """
    prompt = f"Explain the GST reconciliation mismatch for invoice {invoice_number}. Reason: {mismatch_reason}. Amount at risk: ₹{amount}. Provide a concise 2-sentence explanation and a recommended action."
    return await query_gemini(prompt)
