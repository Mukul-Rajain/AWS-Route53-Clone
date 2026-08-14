"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Container from '@cloudscape-design/components/container';
import Form from '@cloudscape-design/components/form';
import FormField from '@cloudscape-design/components/form-field';
import Input from '@cloudscape-design/components/input';
import Button from '@cloudscape-design/components/button';
import SpaceBetween from '@cloudscape-design/components/space-between';
import Header from '@cloudscape-design/components/header';
import Alert from '@cloudscape-design/components/alert';
import Box from '@cloudscape-design/components/box';
import { useAuth } from '@/hooks/useAuth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      router.push('/hosted-zones');
    } catch (err: any) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      backgroundColor: '#232f3e',
    }}>
      <div style={{ width: '420px' }}>
        <Box textAlign="center" padding={{ bottom: 'l' }}>
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg"
            alt="AWS"
            style={{ height: '40px', filter: 'brightness(0) invert(1)' }}
          />
        </Box>
        <form onSubmit={handleLogin}>
          <Form
            actions={
              <Button variant="primary" loading={loading} fullWidth>Sign in</Button>
            }
          >
            <Container header={<Header variant="h2">Sign in</Header>}>
              <SpaceBetween direction="vertical" size="l">
                {error && (
                  <Alert type="error">{error}</Alert>
                )}
                <FormField label="Username">
                  <Input
                    value={username}
                    onChange={event => setUsername(event.detail.value)}
                    placeholder="admin"
                  />
                </FormField>
                <FormField label="Password">
                  <Input
                    type="password"
                    value={password}
                    onChange={event => setPassword(event.detail.value)}
                    placeholder="admin"
                  />
                </FormField>
              </SpaceBetween>
            </Container>
          </Form>
        </form>
      </div>
    </div>
  );
}
