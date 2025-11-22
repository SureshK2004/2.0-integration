import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TableComponent from "@/components/common/TableComponent";
import { ArrowLeft } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

import { getRoles } from "@/api/rolesApi";

const Roles: React.FC = () => {
    const navigate = useNavigate();

    const [page, setPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [totalCount, setTotalCount] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [rolesData, setRolesData] = useState<any[]>([]);

    const org_id = 3;

    const fetchRoles = async () => {
        try {
            const res = await getRoles(org_id, page, itemsPerPage);

            setRolesData(res.results || []);
            setTotalCount(res.count || 0);
            setTotalPages(Math.ceil((res.count || 0) / itemsPerPage));
        } catch (error) {
            console.error("Error fetching roles:", error);
        }
    };

    useEffect(() => {
        fetchRoles();
    }, [page, itemsPerPage]);

    const columns = [
        { key: "sno", label: "S.No" },
        { key: "role_name", label: "Role Name" },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-6 py-6">
            <div className="max-w-7xl mx-auto">

                <div className="bg-white dark:bg-gray-800 px-6 py-4 rounded-lg shadow-sm border mb-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Roles List
                        </h2>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => navigate(-1)}
                                className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                            >
                                <ArrowLeft size={18} /> Back
                            </button>
                            <ThemeToggle />
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 px-6 py-4 rounded-lg shadow-sm border">

                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                        Tables
                    </h2>

                    <TableComponent
                        tableId="roles-table-details"
                        columns={columns}
                        data={rolesData.map((d, idx) => ({
                            ...d,
                            sno: (page - 1) * itemsPerPage + (idx + 1),
                        }))}
                        currentPage={page}
                        totalPages={totalPages}
                        totalCount={totalCount}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setPage}
                        onItemsPerPageChange={(limit) => {
                            setItemsPerPage(limit);
                            setPage(1);
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default Roles;
