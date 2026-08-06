import pandas as pd
import io
import logging
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from datetime import datetime

from app.models.invoice import Invoice, InvoiceSource
from app.models.vendor import Vendor, VendorStatus

logger = logging.getLogger(__name__)

async def get_or_create_vendor(db: AsyncSession, gstin: str, name: str = "Unknown Vendor") -> int:
    result = await db.execute(select(Vendor).where(Vendor.gstin == gstin))
    vendor = result.scalars().first()
    if vendor:
        return vendor.id
    
    # Create mock vendor for demo purposes
    new_vendor = Vendor(
        name=name,
        gstin=gstin,
        risk_score=50,
        compliance_score=80,
        historical_behavior="Neutral",
        recovery_probability=75,
        avg_response_time_days=3.5,
        status=VendorStatus.compliant
    )
    db.add(new_vendor)
    await db.flush() # flush to get the id
    return new_vendor.id

async def parse_csv_content(db: AsyncSession, content: str, source: str):
    df = pd.read_csv(io.StringIO(content))
    # We expect columns like: GSTIN, VendorName, InvoiceNumber, InvoiceDate, TaxableValue, GSTAmount, ITCAmount
    # The actual columns might differ, so we'll do some basic mapping
    
    col_map = {
        'gstin': ['gstin', 'supplier_gstin', 'receiver_gstin', 'ctin', 'vendor_gstin'],
        'name': ['vendorname', 'supplier_name', 'receiver_name', 'name', 'vendor_name'],
        'inv_num': ['invoicenumber', 'inv_no', 'inum', 'invoice_no', 'invoice_number'],
        'inv_date': ['invoicedate', 'inv_dt', 'idt', 'invoice_date'],
        'taxable': ['taxablevalue', 'val', 'taxable_value', 'txval'],
        'gst': ['gstamount', 'gst', 'igst', 'cgst', 'sgst', 'tax_amount'],
        'itc': ['itcamount', 'itc', 'itc_avl']
    }
    
    def find_col(df_cols, possible_names):
        for col in df_cols:
            if str(col).lower().replace(' ', '_').replace('-', '_') in possible_names:
                return col
        return None

    df_cols = df.columns
    c_gstin = find_col(df_cols, col_map['gstin'])
    c_name = find_col(df_cols, col_map['name'])
    c_inv_num = find_col(df_cols, col_map['inv_num'])
    c_inv_date = find_col(df_cols, col_map['inv_date'])
    c_taxable = find_col(df_cols, col_map['taxable'])
    c_gst = find_col(df_cols, col_map['gst'])
    c_itc = find_col(df_cols, col_map['itc'])

    if not all([c_gstin, c_inv_num, c_inv_date]):
        logger.error(f"Missing required columns. Found cols: {list(df_cols)}")
        raise ValueError(f"Missing required columns. Expected something like GSTIN, InvoiceNumber, InvoiceDate")

    for _, row in df.iterrows():
        try:
            gstin_val = str(row[c_gstin]) if c_gstin else "UNKNOWN"
            name_val = str(row[c_name]) if c_name and pd.notna(row[c_name]) else "Unknown Vendor"
            vendor_id = await get_or_create_vendor(db, gstin_val, name_val)

            date_str = str(row[c_inv_date])
            try:
                inv_date = pd.to_datetime(date_str).date()
            except:
                inv_date = datetime.now().date()
            
            tax_val = float(row[c_taxable]) if c_taxable and pd.notna(row[c_taxable]) else 0.0
            gst_val = float(row[c_gst]) if c_gst and pd.notna(row[c_gst]) else 0.0
            itc_val = float(row[c_itc]) if c_itc and pd.notna(row[c_itc]) else gst_val # Default ITC to GST if missing
            
            invoice = Invoice(
                invoice_number=str(row[c_inv_num]),
                vendor_id=vendor_id,
                source=InvoiceSource(source),
                invoice_date=inv_date,
                taxable_value=tax_val,
                gst_amount=gst_val,
                itc_amount=itc_val,
                matched=False
            )
            db.add(invoice)
        except Exception as e:
            logger.warning(f"Failed to parse row: {e}")
            continue
    
    await db.commit()
