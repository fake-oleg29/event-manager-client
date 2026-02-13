export const USER_COLUMNS = [
    {
        header: 'Name',
        accessorKey: 'name',
    },
    {
        header: 'Email',
        accessorKey: 'email',
    },
    {
        header: 'Role',
        accessorKey: 'role',
    },
    {
        header: 'Status',
        accessorKey: 'status',
    },
    {
        header: 'Events',
        accessorKey: 'events',
        cell: ({ row }: { row: unknown }) => {
            const user = row as { _count: { events: number } };
            return <div>{user._count.events || 0}</div>;
        },
    },
    {
        header: 'Tickets',
        accessorKey: 'tickets',
        cell: ({ row }: { row: unknown }) => {
            const user = row as { _count: { tickets: number } };
            return <div>{user._count.tickets || 0}</div>;
        },
    },
    {
        header: 'Joined At',
        accessorKey: 'createdAt',
        cell: ({ row }: { row: unknown }) => {
            const user = row as { createdAt?: Date };
            return <div>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}</div>;
        },
    },
]