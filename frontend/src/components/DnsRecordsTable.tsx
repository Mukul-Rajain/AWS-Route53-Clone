"use client";

import React, { useState, useEffect, useCallback } from 'react';
import Table from '@cloudscape-design/components/table';
import Box from '@cloudscape-design/components/box';
import Button from '@cloudscape-design/components/button';
import TextFilter from '@cloudscape-design/components/text-filter';
import Header from '@cloudscape-design/components/header';
import Pagination from '@cloudscape-design/components/pagination';
import SpaceBetween from '@cloudscape-design/components/space-between';
import { useRouter } from 'next/navigation';
import { DnsRecord } from '@/lib/types';
import { api } from '@/lib/api';
import DeleteConfirmModal from './DeleteConfirmModal';
import EditRecordModal from './EditRecordModal';
import { useNotification } from './Notification';

interface DnsRecordsTableProps {
  zoneId: string;
}

export default function DnsRecordsTable({ zoneId }: DnsRecordsTableProps) {
  const [items, setItems] = useState<DnsRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<DnsRecord[]>([]);
  const [filteringText, setFilteringText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortingColumn, setSortingColumn] = useState<any>(undefined);
  const [sortingDescending, setSortingDescending] = useState(false);
  const { addNotification } = useNotification();
  const router = useRouter();

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const records = await api.getDnsRecords(zoneId);
      setItems(records);
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to load DNS records.' });
    } finally {
      setLoading(false);
    }
  }, [zoneId, addNotification]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const handleDelete = async () => {
    try {
      const ids = selectedItems.map(r => r.id);
      if (ids.length > 1) {
        await api.bulkDeleteDnsRecords(zoneId, ids);
      } else {
        await api.deleteDnsRecord(zoneId, ids[0]);
      }
      addNotification({ type: 'success', content: `Successfully deleted ${selectedItems.length} record(s).` });
      setDeleteModalVisible(false);
      setSelectedItems([]);
      loadRecords();
    } catch (error) {
      addNotification({ type: 'error', content: 'Failed to delete records.' });
    }
  };

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(filteringText.toLowerCase()) ||
    item.type.toLowerCase().includes(filteringText.toLowerCase()) ||
    item.value.toLowerCase().includes(filteringText.toLowerCase())
  );
  
  const sortedItems = [...filteredItems].sort((a, b) => {
    if (!sortingColumn) return 0;
    const field = sortingColumn.sortingField as keyof DnsRecord;
    const valA = a[field] || '';
    const valB = b[field] || '';
    if (valA < valB) return sortingDescending ? 1 : -1;
    if (valA > valB) return sortingDescending ? -1 : 1;
    return 0;
  });

  const PAGE_SIZE = 10;
  const pageItems = sortedItems.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <>
      <Table
        sortingColumn={sortingColumn}
        sortingDescending={sortingDescending}
        onSortingChange={({ detail }) => {
          setSortingColumn(detail.sortingColumn);
          setSortingDescending(detail.isDescending || false);
        }}
        columnDefinitions={[
          {
            id: 'name',
            header: 'Record name',
            cell: item => item.name,
            sortingField: 'name',
          },
          {
            id: 'type',
            header: 'Type',
            cell: item => item.type,
            sortingField: 'type',
          },
          {
            id: 'routing_policy',
            header: 'Routing policy',
            cell: item => item.routing_policy,
          },
          {
            id: 'value',
            header: 'Value/Route traffic to',
            cell: item => (
              <div style={{ maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {item.value}
              </div>
            ),
          },
          {
            id: 'ttl',
            header: 'TTL (seconds)',
            cell: item => item.ttl,
            sortingField: 'ttl',
          },
        ]}
        items={pageItems}
        loadingText="Loading records"
        loading={loading}
        selectionType="multi"
        trackBy="id"
        selectedItems={selectedItems}
        onSelectionChange={({ detail }) => setSelectedItems(detail.selectedItems as DnsRecord[])}
        empty={
          <Box margin={{ vertical: 'xs' }} textAlign="center" color="inherit">
            <SpaceBetween size="m">
              <b>No records</b>
              <Button onClick={() => router.push(`/hosted-zones/${zoneId}/create`)}>Create record</Button>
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
            filteringPlaceholder="Find records"
            countText={`${filteredItems.length} match${filteredItems.length !== 1 ? 'es' : ''}`}
          />
        }
        header={
          <Header
            counter={selectedItems.length ? `(${selectedItems.length}/${items.length})` : `(${items.length})`}
            actions={
              <SpaceBetween direction="horizontal" size="xs">
                <Button disabled={selectedItems.length !== 1} onClick={() => setEditModalVisible(true)}>Edit record</Button>
                <Button disabled={selectedItems.length === 0} onClick={() => setDeleteModalVisible(true)}>Delete record</Button>
                <Button variant="primary" onClick={() => router.push(`/hosted-zones/${zoneId}/create`)}>Create record</Button>
              </SpaceBetween>
            }
          >
            Records
          </Header>
        }
        pagination={
          <Pagination
            currentPageIndex={currentPage}
            onChange={({ detail }) => setCurrentPage(detail.currentPageIndex)}
            pagesCount={Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))}
          />
        }
      />
      <DeleteConfirmModal
        visible={deleteModalVisible}
        onDismiss={() => setDeleteModalVisible(false)}
        onConfirm={handleDelete}
        title="Delete records"
        itemCount={selectedItems.length}
      />
      {selectedItems.length === 1 && (
        <EditRecordModal
          visible={editModalVisible}
          record={selectedItems[0]}
          zoneId={zoneId}
          onDismiss={() => setEditModalVisible(false)}
          onSave={() => { loadRecords(); setSelectedItems([]); }}
        />
      )}
    </>
  );
}
