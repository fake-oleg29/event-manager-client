"use client";
import { useUserStore } from "@/store/useUserStore";
import { useEffect, use, useCallback } from "react";
import { USER_COLUMNS } from "@/config/user/columnConfig";
import { Table } from "@/components/table";
import { Loading } from "@/components/ui/Loading";

const UserPage = ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = use(params);
  const { users, loading, error, fetchUserById } = useUserStore();

  const handleFetchUser = useCallback(() => {
    if (id) {
      fetchUserById(id);
    }
  }, [id, fetchUserById]);

  useEffect(() => {
    handleFetchUser();
  }, [handleFetchUser]);

  if (loading) {
    return <Loading message="Loading user data..." />;
  }

  //   if (error) {
  //     return (
  //       <div className="flex items-center justify-center min-h-[400px]">
  //         <div className="text-center p-6 bg-red-50 border border-red-200 rounded-lg max-w-md">
  //           <p className="text-red-600 font-medium mb-2">Error loading user</p>
  //           <p className="text-red-500 text-sm">{error}</p>
  //           <button
  //             onClick={handleFetchUser}
  //             className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
  //           >
  //             Try again
  //           </button>
  //         </div>
  //       </div>
  //     );
  //   }

  if (!users || users.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-2">No user found</p>
          <p className="text-gray-400 text-sm">
            User with ID &quot;{id}&quot; does not exist
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col">
      <div className="flex-1">
        <Table columns={USER_COLUMNS} data={users} className="h-full" />
      </div>
    </div>
  );
};

export default UserPage;
