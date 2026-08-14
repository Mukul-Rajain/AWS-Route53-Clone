from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime

from ..database import get_session
from ..models import HostedZone, DnsRecord
from ..schemas import CreateDnsRecordRequest, UpdateDnsRecordRequest, BulkDeleteRequest
from ..utils import generate_record_id, require_auth

router = APIRouter(prefix="/api/hosted-zones/{zone_id}/records", tags=["dns-records"], dependencies=[Depends(require_auth)])

@router.get("/", response_model=List[DnsRecord])
def list_records(zone_id: str, search: Optional[str] = None, type: Optional[str] = None, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    statement = select(DnsRecord).where(DnsRecord.zone_id == full_zone_id)
    records = session.exec(statement).all()
    
    if search:
        records = [r for r in records if search.lower() in r.name.lower()]
    if type:
        records = [r for r in records if r.type.lower() == type.lower()]
        
    return records

@router.get("/{record_id}", response_model=DnsRecord)
def get_record(zone_id: str, record_id: str, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    record = session.get(DnsRecord, record_id)
    if not record or record.zone_id != full_zone_id:
        raise HTTPException(status_code=404, detail="DNS Record not found")
    return record

@router.post("/", response_model=DnsRecord, status_code=status.HTTP_201_CREATED)
def create_record(zone_id: str, request: CreateDnsRecordRequest, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
        
    now = datetime.utcnow().isoformat()
    record = DnsRecord(
        id=generate_record_id(),
        zone_id=full_zone_id,
        name=request.name,
        type=request.type,
        value=request.value,
        ttl=request.ttl if request.ttl is not None else 300,
        routing_policy="Simple",
        created_at=now,
        updated_at=now
    )
    
    zone.record_count += 1
    zone.updated_at = now
    
    session.add(record)
    session.add(zone)
    session.commit()
    session.refresh(record)
    
    return record

@router.put("/{record_id}", response_model=DnsRecord)
def update_record(zone_id: str, record_id: str, request: UpdateDnsRecordRequest, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    record = session.get(DnsRecord, record_id)
    if not record or record.zone_id != full_zone_id:
        raise HTTPException(status_code=404, detail="DNS Record not found")
        
    if request.name is not None:
        record.name = request.name
    if request.type is not None:
        record.type = request.type
    if request.value is not None:
        record.value = request.value
    if request.ttl is not None:
        record.ttl = request.ttl
        
    record.updated_at = datetime.utcnow().isoformat()
    
    session.add(record)
    session.commit()
    session.refresh(record)
    
    return record

@router.delete("/{record_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_record(zone_id: str, record_id: str, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
        
    record = session.get(DnsRecord, record_id)
    if not record or record.zone_id != full_zone_id:
        raise HTTPException(status_code=404, detail="DNS Record not found")
        
    zone.record_count = max(0, zone.record_count - 1)
    zone.updated_at = datetime.utcnow().isoformat()
    
    session.delete(record)
    session.add(zone)
    session.commit()
    return

@router.post("/bulk-delete", status_code=status.HTTP_204_NO_CONTENT)
def bulk_delete_records(zone_id: str, request: BulkDeleteRequest, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
        
    deleted_count = 0
    for rid in request.ids:
        record = session.get(DnsRecord, rid)
        if record and record.zone_id == full_zone_id:
            session.delete(record)
            deleted_count += 1
            
    if deleted_count > 0:
        zone.record_count = max(0, zone.record_count - deleted_count)
        zone.updated_at = datetime.utcnow().isoformat()
        session.add(zone)
        session.commit()
        
    return
