"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Table from '@cloudscape-design/components/table';
import Box from '@cloudscape-design/components/box';
import Button from '@cloudscape-design/components/button';
import TextFilter from '@cloudscape-design/components/text-filter';
import Header from '@cloudscape-design/components/header';
import Pagination from '@cloudscape-design/components/pagination';
import SpaceBetween from '@cloudscape-design/components/space-between';
import CloudscapeLink from '@cloudscape-design/components/link';
import CollectionPreferences from '@cloudscape-design/components/collection-preferences';
import { useRouter } from 'next/navigation';
import { HostedZone } from '@/lib/types';
import { api } from '@/lib/api';
import DeleteConfirmModal from './DeleteConfirmModal';
import EditHostedZoneModal from './EditHostedZoneModal';
import { useNotification } from './Notification';

function extractZoneShortId(fullId: string): string {
  // "/hostedzone/ZXXXXXXXXXXXX" → "ZXXXXXXXXXXXX"
  return fullId.replace('/hostedzone/', '');
}

export default function HostedZonesTable() {
  const [items, setItems] = useState<HostedZone[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<HostedZone[]>([]);
  const [filteringText, setFilteringText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [preferences, setPreferences] = useState({
    pageSize: 10,
    visibleContent: ['name', 'type', 'createdBy', 'record_count', 'description', 'hostedZoneId'],
  });
  const [sortingColumn, setSortingColumn] = useState<any>(undefined);
  const [sortingDescending, setSortingDescending] = useState(false);
  const { addNotification } = useNotification();
  const router = useRouter();

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const loadZones = useCallback(async () => {
    setLoading(true);
    try {
      const zones = await api.getHostedZones();
      setItems(zones);
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to load hosted zones.' });
    } finally {
      setLoading(false);
    }
  }, [addNotification]);

  useEffect(() => {
    loadZones();
  }, [loadZones]);

  const handleDelete = async () => {
    try {
      for (const zone of selectedItems) {
        const shortId = extractZoneShortId(zone.id);
        await api.deleteHostedZone(shortId);
      }
      addNotification({ type: 'success', content: `Successfully deleted ${selectedItems.length} hosted zone(s).` });
      setDeleteModalVisible(false);
      setSelectedItems([]);
      loadZones();
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to delete hosted zones.' });
    }
  };

  const handleExport = async () => {
    if (selectedItems.length !== 1) return;
    try {
      const shortId = extractZoneShortId(selectedItems[0].id);
      const data = await api.exportHostedZone(shortId);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedItems[0].name.replace(/\.$/, '')}_zone_export.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addNotification({ type: 'success', content: 'Zone exported successfully.' });
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to export zone.' });
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(filteringText.toLowerCase())
  );
  
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (!sortingColumn) return 0;
    const field = sortingColumn.sortingField as keyof HostedZone;
    let valA = a[field] || '';
    let valB = b[field] || '';
    if (field === 'id') {
      valA = extractZoneShortId(a.id);
      valB = extractZoneShortId(b.id);
    }
    if (valA < valB) return sortingDescending ? 1 : -1;
    if (valA > valB) return sortingDescending ? -1 : 1;
    return 0;
  });

  const PAGE_SIZE = preferences.pageSize || 10;
  const pageItems = sortedItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <Table
        variant="full-page"
        stickyHeader
        sortingColumn={sortingColumn}
        sortingDescending={sortingDescending}
        onSortingChange={({ detail }) => {
          setSortingColumn(detail.sortingColumn);
          setSortingDescending(detail.isDescending || false);
        }}
        visibleColumns={preferences.visibleContent}
        columnDefinitions={[
          {
            id: 'name',
            header: 'Hosted zone name',
            cell: item => (
              <CloudscapeLink
                onFollow={(e) => {
                  e.preventDefault();
                  router.push(`/hosted-zones/${extractZoneShortId(item.id)}`);
                }}
                href={`/hosted-zones/${extractZoneShortId(item.id)}`}
              >
                {item.name}
              </CloudscapeLink>
            ),
            sortingField: 'name',
          },
          {
            id: 'type',
            header: 'Type',
            cell: item => item.type,
            sortingField: 'type',
          },
          {
            id: 'createdBy',
            header: 'Created by',
            cell: () => '-',
            sortingField: 'createdBy',
          },
          {
            id: 'record_count',
            header: 'Record count',
            cell: item => item.record_count,
            sortingField: 'record_count',
          },
          {
            id: 'description',
            header: 'Description',
            cell: item => item.comment || '-',
            sortingField: 'comment',
          },
          {
            id: 'hostedZoneId',
            header: 'Hosted zone ID',
            cell: item => extractZoneShortId(item.id),
            sortingField: 'id',
          },
        ]}
        items={pageItems}
        loadingText="Loading resources"
        loading={loading}
        selectionType="multi"
        trackBy="id"
        selectedItems={selectedItems}
        onSelectionChange={({ detail }) => setSelectedItems(detail.selectedItems as HostedZone[])}
        empty={
          <Box margin={{ vertical: 'xs' }} textAlign="center" color="inherit">
            <SpaceBetween size="m">
              <b>No hosted zones</b>
              <p style={{ margin: 0, paddingBottom: '10px' }}>There are no hosted zones created for this account.</p>
              <Button variant="primary" className="aws-orange-btn" onClick={() => router.push('/hosted-zones/create')}>Create hosted zone</Button>
            </SpaceBetween>
          </Box>
        }
        filter={
          <TextFilter
            filteringText={filteringText}
            onChange={({ detail }) => {
              setFilteringText(detail.filteringText);
              setCurrentPage(1);
            }}
            filteringPlaceholder="Filter records by property or value"
            countText={`${filteredItems.length} match${filteredItems.length !== 1 ? 'es' : ''}`}
          />
        }
        header={
          <Header
            variant="awsui-h1-sticky"
            description={
              <span>
                Automatic mode is the current search behavior optimized for best filter results.{' '}
                <CloudscapeLink href="#">To change modes go to settings.</CloudscapeLink>
              </span>
            }
            counter={selectedItems.length ? `(${selectedItems.length}/${items.length})` : `(${items.length})`}
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button iconName="refresh" onClick={loadZones} ariaLabel="Refresh" />
                <Button
                  disabled={selectedItems.length !== 1}
                  onClick={() => router.push(`/hosted-zones/${extractZoneShortId(selectedItems[0]?.id)}`)}
                >
                  View details
                </Button>
                <Button disabled={selectedItems.length !== 1} onClick={() => setEditModalVisible(true)}>Edit</Button>
                <Button disabled={selectedItems.length === 0} onClick={() => setDeleteModalVisible(true)}>Delete</Button>
                <Button variant="primary" className="aws-orange-btn" onClick={() => router.push('/hosted-zones/create')}>Create hosted zone</Button>
              </SpaceBetween>
            }
          >
            Hosted zones
          </Header>
        }
        pagination={
          <Pagination
            currentPageIndex={currentPage}
            onChange={({ detail }) => setCurrentPage(detail.currentPageIndex)}
            pagesCount={Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))}
          />
        }
        preferences={
          <CollectionPreferences
            title="Preferences"
            confirmLabel="Confirm"
            cancelLabel="Cancel"
            preferences={preferences}
            onConfirm={({ detail }) => setPreferences(detail as any)}
            pageSizePreference={{
              title: 'Page size',
              options: [
                { value: 10, label: '10 resources' },
                { value: 25, label: '25 resources' },
                { value: 50, label: '50 resources' },
              ],
            }}
            visibleContentPreference={{
              title: 'Select visible columns',
              options: [
                {
                  label: 'Hosted zone properties',
                  options: [
                    { id: 'name', label: 'Hosted zone name' },
                    { id: 'type', label: 'Type' },
                    { id: 'createdBy', label: 'Created by' },
                    { id: 'record_count', label: 'Record count' },
                    { id: 'description', label: 'Description' },
                    { id: 'hostedZoneId', label: 'Hosted zone ID' },
                  ],
                },
              ],
            }}
          />
        }
      />
      <DeleteConfirmModal
        visible={deleteModalVisible}
        onDismiss={() => setDeleteModalVisible(false)}
        onConfirm={handleDelete}
        title="Delete hosted zones"
        itemCount={selectedItems.length}
      />
      {selectedItems.length === 1 && (
        <EditHostedZoneModal
          visible={editModalVisible}
          zone={selectedItems[0]}
          onDismiss={() => setEditModalVisible(false)}
          onSave={() => { loadZones(); setSelectedItems([]); }}
        />
      )}
    </>
  );
}
