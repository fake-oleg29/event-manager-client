"use client";
import { useTicketStore } from "@/store/useTicketStore";
import { useEffect } from "react";
import { TICKET_COLUMNS } from "@/config/ticket/columnConfig";
import { Table } from "@/components/table";
import { Loading } from "@/components/ui/Loading";

const TicketsPage = () => {
  const { tickets, loading, error, fetchTickets } = useTicketStore();
  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);
  if (loading) {
    return <Loading message="Loading tickets..." />;
  }
  if (error) {
    return <div>Error: {error}</div>;
  }
  if (tickets.length === 0) {
    return <div>No tickets found</div>;
  }

  return (
    <div className="w-full flex flex-col">
      {/* <EventCard /> */}
      <div className="flex-1">
        <Table columns={TICKET_COLUMNS} data={tickets} className="h-full" />
      </div>
    </div>
  );
};

export default TicketsPage;
