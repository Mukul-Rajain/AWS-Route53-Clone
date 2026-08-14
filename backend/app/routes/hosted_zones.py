from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime

from ..database import get_session
from ..models import HostedZone, DnsRecord
from ..schemas import CreateHostedZoneRequest, UpdateHostedZoneRequest
from ..utils import generate_zone_id, generate_record_id, require_auth

router = APIRouter(prefix="/api/hosted-zones", tags=["hosted-zones"], dependencies=[Depends(require_auth)])

@router.get("/", response_model=List[HostedZone])
def list_zones(search: Optional[str] = None, session: Session = Depends(get_session)):
    statement = select(HostedZone)
    zones = session.exec(statement).all()
    if search:
        zones = [z for z in zones if search.lower() in z.name.lower()]
    return zones

@router.get("/{zone_id}", response_model=HostedZone)
def get_zone(zone_id: str, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
    return zone

@router.post("/", response_model=HostedZone, status_code=status.HTTP_201_CREATED)
def create_zone(request: CreateHostedZoneRequest, session: Session = Depends(get_session)):
    zone_id = generate_zone_id()
    now = datetime.utcnow().isoformat()
    
    zone = HostedZone(
        id=zone_id,
        name=request.name,
        type=request.type,
        comment=request.comment,
        record_count=2,
        created_at=now,
        updated_at=now
    )
    session.add(zone)
    
    ns_record = DnsRecord(
        id=generate_record_id(),
        zone_id=zone_id,
        name=request.name,
        type="NS",
        value="ns-1.awsdns-01.org\nns-2.awsdns-02.co.uk\nns-3.awsdns-03.com\nns-4.awsdns-04.net",
        ttl=172800,
        routing_policy="Simple",
        created_at=now,
        updated_at=now
    )
    session.add(ns_record)
    
    soa_record = DnsRecord(
        id=generate_record_id(),
        zone_id=zone_id,
        name=request.name,
        type="SOA",
        value="ns-1.awsdns-01.org. awsdns-hostmaster.amazon.com. 1 7200 900 1209600 86400",
        ttl=900,
        routing_policy="Simple",
        created_at=now,
        updated_at=now
    )
    session.add(soa_record)
    
    session.commit()
    session.refresh(zone)
    return zone

@router.put("/{zone_id}", response_model=HostedZone)
def update_zone(zone_id: str, request: UpdateHostedZoneRequest, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
    
    if request.comment is not None:
        zone.comment = request.comment
        zone.updated_at = datetime.utcnow().isoformat()
        session.add(zone)
        session.commit()
        session.refresh(zone)
    
    return zone

@router.delete("/{zone_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_zone(zone_id: str, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
    
    records = session.exec(select(DnsRecord).where(DnsRecord.zone_id == full_zone_id)).all()
    for record in records:
        session.delete(record)
        
    session.delete(zone)
    session.commit()
    return

@router.get("/{zone_id}/export")
def export_zone(zone_id: str, session: Session = Depends(get_session)):
    full_zone_id = f"/hostedzone/{zone_id}"
    zone = session.get(HostedZone, full_zone_id)
    if not zone:
        raise HTTPException(status_code=404, detail="Hosted zone not found")
        
    records = session.exec(select(DnsRecord).where(DnsRecord.zone_id == full_zone_id)).all()
    return {
        "zone": zone,
        "records": records
    }
