import AppShell from '@/components/AppShell';
import CreateRecordForm from '@/components/CreateRecordForm';

export default function CreateRecordPage({ params }: { params: { zoneId: string } }) {
  return (
    <AppShell>
      <CreateRecordForm zoneId={params.zoneId} />
    </AppShell>
  );
}
