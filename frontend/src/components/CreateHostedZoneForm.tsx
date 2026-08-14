"use client";

import React, { useState } from 'react';
import Form from '@cloudscape-design/components/form';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Button from '@cloudscape-design/components/button';
import Container from '@cloudscape-design/components/container';
import Header from '@cloudscape-design/components/header';
import FormField from '@cloudscape-design/components/form-field';
import Input from '@cloudscape-design/components/input';
import Textarea from '@cloudscape-design/components/textarea';
import RadioGroup from '@cloudscape-design/components/radio-group';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useNotification } from './Notification';

export default function CreateHostedZoneForm() {
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [type, setType] = useState('Public');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();
  const { addNotification } = useNotification();
  
  const validateDomain = (domain: string) => {
    if (!domain) return "Domain name is required.";
    if (!domain.includes('.')) return "Domain name must contain at least one dot.";
    const domainRegex = /^([a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;
    if (!domainRegex.test(domain)) return "Invalid domain name format.";
    return null;
  };

  const nameError = name ? validateDomain(name) : null;
  const isFormValid = name.length > 0 && nameError === null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createHostedZone({
        name,
        type: type as 'Public' | 'Private',
        comment
      });
      addNotification({ type: 'success', content: `Successfully created hosted zone ${name}.` });
      router.push('/hosted-zones');
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to create hosted zone.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Form
        actions={
          <SpaceBetween direction="horizontal" size="xs">
            <Button variant="link" onClick={() => router.push('/hosted-zones')} formAction="none">Cancel</Button>
            <Button variant="primary" loading={submitting} disabled={!isFormValid}>Create hosted zone</Button>
          </SpaceBetween>
        }
      >
        <SpaceBetween direction="vertical" size="l">
          <Container header={<Header variant="h2">Hosted zone configuration</Header>}>
            <SpaceBetween direction="vertical" size="l">
              <FormField
                label="Domain name"
                description="Enter the name of the domain. For example, example.com"
                errorText={nameError}
              >
                <Input
                  value={name}
                  onChange={({ detail }) => setName(detail.value)}
                  placeholder="example.com"
                />
              </FormField>

              <FormField
                label="Description"
                description="Optional description for the hosted zone"
              >
                <Textarea
                  value={comment}
                  onChange={({ detail }) => setComment(detail.value)}
                />
              </FormField>

              <FormField
                label="Type"
                description="Public hosted zones are visible on the internet. Private hosted zones route traffic within Amazon VPCs."
              >
                <RadioGroup
                  value={type}
                  onChange={({ detail }) => setType(detail.value)}
                  items={[
                    { value: 'Public', label: 'Public hosted zone' },
                    { value: 'Private', label: 'Private hosted zone' }
                  ]}
                />
              </FormField>
            </SpaceBetween>
          </Container>
        </SpaceBetween>
      </Form>
    </form>
  );
}
