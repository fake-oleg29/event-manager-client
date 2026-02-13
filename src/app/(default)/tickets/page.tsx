'use client';
import { useTicketStore } from '@/store/useTicketStore';
import { useEffect } from 'react';
import { TICKET_COLUMNS } from '@/config/ticket/columnConfig';
import { Table } from '@/components/table';

const TicketsPage = () => {
  const { tickets, loading, error, fetchTickets } = useTicketStore();
  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);
  if (loading) {
    return <div>Loading...</div>;
  }
  if (error) {
    return <div>Error: {error}</div>;
  }
  if (tickets.length === 0) {
    return <div>No tickets found</div>;
  }

  return (
    <div>
      {/* <EventCard /> */}
      <Table columns={TICKET_COLUMNS} data={tickets} />
    </div>
  );
};

export default TicketsPage;