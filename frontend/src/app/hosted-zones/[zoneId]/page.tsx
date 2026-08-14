import AppShell from '@/components/AppShell';
import DnsRecordsTable from '@/components/DnsRecordsTable';

export default function ZoneDetailsPage({ params }: { params: { zoneId: string } }) {
  return (
    <AppShell>
      <DnsRecordsTable zoneId={params.zoneId} />
    </AppShell>
  );
}
