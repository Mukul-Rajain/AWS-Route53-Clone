"use client";

import React, { useState, useEffect } from 'react';
import Form from '@cloudscape-design/components/form';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Container from '@cloudscape-design/components/container';
import Header from '@cloudscape-design/components/header';
import FormField from '@cloudscape-design/components/form-field';
import Input from '@cloudscape-design/components/input';
import Textarea from '@cloudscape-design/components/textarea';
import Select from '@cloudscape-design/components/select';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useNotification } from './Notification';

interface CreateRecordFormProps {
  zoneId: string;
}

const RECORD_TYPES = [
  { label: 'A – Routes traffic to an IPv4 address', value: 'A' },
  { label: 'AAAA – Routes traffic to an IPv6 address', value: 'AAAA' },
  { label: 'CNAME – Routes traffic to another domain name', value: 'CNAME' },
  { label: 'MX – Specifies mail servers', value: 'MX' },
  { label: 'NS – Delegates a subdomain to a name server', value: 'NS' },
  { label: 'PTR – Maps an IP address to a domain name', value: 'PTR' },
  { label: 'SRV – Service locator', value: 'SRV' },
  { label: 'TXT – Text records', value: 'TXT' },
  { label: 'CAA – Certificate Authority Authorization', value: 'CAA' },
];

const HELPER_TEXT: Record<string, string> = {
  A: 'Enter one IPv4 address per line (e.g., 192.0.2.1)',
  AAAA: 'Enter one IPv6 address per line (e.g., 2001:0db8:85a3::8a2e:0370:7334)',
  CNAME: 'Enter the domain name that this record should point to (e.g., www.example.com)',
  MX: 'Enter priority and mail server, one per line (e.g., 10 mail.example.com)',
  NS: 'Enter one name server per line (e.g., ns-1.awsdns-01.org)',
  PTR: 'Enter the domain name (e.g., host.example.com)',
  SRV: 'Enter priority weight port target (e.g., 1 10 5269 xmpp-server.example.com)',
  TXT: 'Enclose text in quotation marks, one per line (e.g., "v=spf1 include:example.com ~all")',
  CAA: 'Enter flags tag value (e.g., 0 issue "letsencrypt.org")',
};

export default function CreateRecordForm({ zoneId }: CreateRecordFormProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState(RECORD_TYPES[0]);
  const [value, setValue] = useState('');
  const [ttl, setTtl] = useState('300');
  const [submitting, setSubmitting] = useState(false);
  const [zoneName, setZoneName] = useState('...');
  const router = useRouter();
  const { addNotification } = useNotification();
  
  const valueError = value.trim() ? null : "Value is required.";
  const ttlNumber = parseInt(ttl, 10);
  const ttlError = (isNaN(ttlNumber) || ttlNumber <= 0) ? "TTL must be a positive number." : null;
  const nameError = name.includes(' ') ? "Record name cannot contain spaces." : null; // empty is allowed for apex
  
  const isFormValid = !valueError && !ttlError && !nameError;

  useEffect(() => {
    const fetchZone = async () => {
      try {
        const zone = await api.getHostedZone(zoneId);
        setZoneName(zone.name);
      } catch (error) {
        console.error("Failed to load zone details", error);
      }
    };
    fetchZone();
  }, [zoneId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const recordName = name ? `${name}.${zoneName}` : zoneName;
      await api.createDnsRecord(zoneId, {
        name: recordName,
        type: type.value,
        value,
        ttl: parseInt(ttl, 10),
      });
      addNotification({ type: 'success', content: `Successfully created ${type.value} record for ${recordName}.` });
      router.push(`/hosted-zones/${zoneId}`);
    } catch (error: any) {
      addNotification({ type: 'error', content: error.message || 'Failed to create record.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Form
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={() => router.push(`/hosted-zones/${zoneId}`)} formAction="none">Cancel</Button>
            <Button variant="primary" loading={submitting} disabled={!isFormValid}>Create records</Button>
          </SpaceBetween>
        }
        header={<Header variant="h1">Create record</Header>}
      >
        <SpaceBetween direction="vertical" size="l">
          <Container header={<Header variant="h2">Record details</Header>}>
            <SpaceBetween direction="vertical" size="l">
              <FormField
                label="Record name"
                description={`The domain name ${zoneName} is automatically appended.`}
                errorText={nameError}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Input
                    value={name}
                    onChange={({ detail }) => setName(detail.value)}
                    placeholder="www"
                  />
                  <span style={{ whiteSpace: 'nowrap', color: '#545b64' }}>.{zoneName}</span>
                </div>
              </FormField>

              <FormField
                label="Record type"
                description="Choose the DNS record type"
              >
                <Select
                  selectedOption={type}
                  onChange={({ detail }) => setType(detail.selectedOption as typeof type)}
                  options={RECORD_TYPES}
                />
              </FormField>

              <FormField
                label="Value"
                description={HELPER_TEXT[type.value] || 'Enter the record value'}
                errorText={valueError}
              >
                <Textarea
                  value={value}
                  onChange={({ detail }) => setValue(detail.value)}
                  rows={4}
                />
              </FormField>

              <FormField
                label="TTL (seconds)"
                description="The amount of time, in seconds, that you want DNS recursive resolvers to cache information about this record"
                errorText={ttlError}
              >
                <Input
                  type="number"
                  value={ttl}
                  onChange={({ detail }) => setTtl(detail.value)}
                />
              </FormField>
            </SpaceBetween>
          </Container>
        </SpaceBetween>
      </Form>
    </form>
  );
}
