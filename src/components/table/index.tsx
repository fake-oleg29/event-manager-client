
interface TableColumn {
    header: string;
    accessorKey: string;
    cell?: ({ row }: { row: unknown }) => React.ReactNode;
}

interface TableProps {
    columns: TableColumn[];
    data: unknown[];
}

export const Table = ({ columns, data }: TableProps) => {
    const formatCellValue = (value: unknown): string => {
        if (value === null || value === undefined) return '-';
        if (Array.isArray(value)) return value.join(', ');
        if (value instanceof Date) return value.toLocaleDateString();
        return String(value);
    };

    const getRowId = (row: unknown, index: number): string | number => {
        if (typeof row === 'object' && row !== null && 'id' in row) {
            const rowWithId = row as { id: string | number };
            return rowWithId.id;
        }
        return index;
    };

    const getCellValue = (row: unknown, accessorKey: string): unknown => {
        if (typeof row === 'object' && row !== null) {
            return (row as Record<string, unknown>)[accessorKey];
        }
        return undefined;
    };

    return (
        <div
            className="
                border border-gray-200 rounded-lg
                w-full max-w-[1100px]
                h-[600px]
                overflow-auto
            "
        >
            <table className="w-full divide-y divide-gray-200">
                <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.accessorKey}
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider whitespace-nowrap"
                            >
                                {column.header}
                            </th>
                        ))}
                    </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                    {data.map((row, index) => (
                        <tr key={getRowId(row, index)} className="hover:bg-gray-50">
                            {columns.map((column) => (
                                <td
                                    key={column.accessorKey}
                                    className="px-6 py-4 text-sm text-gray-900 whitespace-nowrap"
                                >
                                    {column.cell 
                                        ? column.cell({ row }) 
                                        : formatCellValue(getCellValue(row, column.accessorKey))
                                    }
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};