"use client";

import React from 'react';
import Container from '@cloudscape-design/components/container';
import Header from '@cloudscape-design/components/header';
import Icon from '@cloudscape-design/components/icon';
import Box from '@cloudscape-design/components/box';

interface ComingSoonProps {
  title: string;
  description?: string;
}

export default function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <Container header={<Header variant="h2">{title}</Header>}>
      <Box textAlign="center" padding={{ vertical: 'xxl' }}>
        <Icon name="status-info" size="large" variant="normal" />
        <Box variant="h3" padding={{ top: 'm' }}>Coming soon</Box>
        {description && (
          <Box variant="p" color="text-body-secondary" padding={{ top: 'xxs' }}>
            {description}
          </Box>
        )}
      </Box>
    </Container>
  );
}
