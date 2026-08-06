from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
import logging
import io
import pandas as pd

from app.db.session import get_db
from app.models.upload import Upload, UploadType
from app.schemas.upload import UploadCreate, UploadResponse, UploadStatus

from app.services.csv_parser import parse_csv_content

router = APIRouter()
logger = logging.getLogger(__name__)

@router.post("", response_model=UploadResponse, status_code=201)
async def upload_gst_file(
    upload_in: UploadCreate,
    db: AsyncSession = Depends(get_db)
):
    if not upload_in.file_name.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")
    
    try:
        content_str = upload_in.content
        
        # Simple count of rows using pandas to ensure it's a valid CSV
        df = pd.read_csv(io.StringIO(content_str))
        rows_processed = len(df)
        
        # Parse and save invoices to DB
        await parse_csv_content(db, content_str, upload_in.type.value)
        
        upload_record = Upload(
            type=upload_in.type,
            file_name=upload_in.file_name,
            content=content_str,
            rows_processed=rows_processed
        )
        db.add(upload_record)
        await db.commit()
        await db.refresh(upload_record)
        
        return upload_record
    except Exception as e:
        logger.error(f"Error processing file upload: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Invalid file content: {str(e)}")

@router.get("/status", response_model=list[UploadStatus])
async def get_upload_status(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Upload).order_by(Upload.uploaded_at.desc()))
    uploads = result.scalars().all()
    
    status_list = []
    for u in uploads:
        status_list.append(UploadStatus(
            type=u.type.value,
            fileName=u.file_name,
            rowsProcessed=u.rows_processed,
            uploadedAt=u.uploaded_at,
            status="Processed"
        ))
    return status_list
