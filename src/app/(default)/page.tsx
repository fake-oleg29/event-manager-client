"use client";
import { useEventStore } from "@/store/useEventStore";
import { useCallback, useEffect } from "react";
import { EVENT_COLUMNS } from "@/config/event/columnConfig";
import { Table } from "@/components/table";
import ModalCreateEvent from "@/components/event/modal-create-event";
import { Button } from "@/components/buttons";
import { useState } from "react";
// no longer need CreateEventData for create
import { Loading } from "@/components/ui/Loading";

const EventPage = () => {
  const { events, loading, error, fetchEvents, createEvent } = useEventStore();
  const [isOpen, setIsOpen] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleOpen = useCallback(() => {
    setIsOpen(true);
    setSubmitError(null);
  }, []);
  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSubmitError(null);
  }, []);

  const handleSubmit = useCallback(
    async (data: any) => {
      try {
        setSubmitError(null);
        await createEvent(data);
        setIsOpen(false);
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to create event. Please try again.";
        setSubmitError(errorMessage);
        console.error("Failed to create event:", error);
      }
    },
    [createEvent],
  );

  return (
    <div className="w-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <Button text="Create Event" onClick={handleOpen} />
      </div>
      {loading ? (
        <Loading message="Loading events..." />
      ) : error ? (
        <p>{error}</p>
      ) : (
        <div className="w-full h-[500px] overflow-auto border rounded-lg">
          <Table columns={EVENT_COLUMNS} data={events} />
        </div>
      )}
      <ModalCreateEvent
        isOpen={isOpen}
        onClose={handleClose}
        onSubmit={handleSubmit}
      />
    </div>
  );
};

export default EventPage;
