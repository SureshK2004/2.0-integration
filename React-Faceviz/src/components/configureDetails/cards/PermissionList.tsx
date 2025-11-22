
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TableComponent from "@/components/common/TableComponent";
import PermissionAddModal from "./PermissionAddModal";
import PermissionEditModal from "./PermissionEditModal";
import DeleteModal from "./DeleteModal";
import { ArrowBigDownDash, ArrowLeft, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

import {
    createPermission,
    deletePermission,
    getPermissionTypes,
    updatePermission,
    Permission,
} from "@/api/permissionlistApi";

const PermissionList: React.FC = () => {
    const navigate = useNavigate();

    const [permissionData, setPermissionData] = useState<Permission[]>([]);
    const [page, setPage] = useState<number>(1);
    const [itemsPerPage, setItemsPerPage] = useState<number>(5);

    const [showAdd, setShowAdd] = useState<boolean>(false);
    const [showEdit, setShowEdit] = useState<boolean>(false);
    const [showDelete, setShowDelete] = useState<boolean>(false);

    const [selectedItem, setSelectedItem] = useState<Permission | null>(null);
    const [loading, setLoading] = useState<boolean>(false);

    
    const org_id = 3;

    const columns = [
        { key: "sno", label: "S.No" },
        { key: "name", label: "Name" },
        { key: "no_of_permission", label: "Total Permission" },
        { key: "timezone_type", label: "Date / Time" },
        { key: "config_label", label: "Monthly / Yearly" },
        // { key: "created_date", label: "Created Date" },
        { key: "actions", label: "Actions" },
    ];

    const renderActions = (row: Permission) => (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                className="bg-gray-200 dark:bg-gray-800 text-green-600 border-green-600"
                onClick={() => {
                    setSelectedItem(row);
                    setShowEdit(true);
                }}
            >
                <Edit className="w-4 h-4" />
            </Button>

            <Button
                variant="outline"
                size="sm"
                className="bg-gray-200 dark:bg-gray-800 text-red-600 border-red-600"
                onClick={() => {
                    setSelectedItem(row);
                    setShowDelete(true);
                }}
            >
                <Trash2 className="w-4 h-4" />
            </Button>
        </div>
    );

    const fetchPermissions = async () => {
        setLoading(true);
        try {
            const res = await getPermissionTypes(org_id);

            if (res.success && res.data) {
                
                const mapped = res.data.map((item: any) => ({
                    ...item,
                   
                    config_label:
                        item.config_type === "Monthly" ||
                            item.config_type === "monthly" ||
                            item.config_type === 1 ||
                            item.config_type === "1"
                            ? "Monthly"
                            : item.config_type === "Yearly" ||
                                item.config_type === "yearly" ||
                                item.config_type === 2 ||
                                item.config_type === "2"
                                ? "Yearly"
                                : String(item.config_type || ""),
                    // created_date: item.created_date
                    //     ? new Date(item.created_date).toLocaleString()
                    //     : "",
                }));

                setPermissionData(mapped);
            } else {
                setPermissionData([]);
            }
        } catch (err) {
            console.error("Error fetching permissions", err);
            setPermissionData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (formData: any) => {
        try {
            const payload = {
                permission_name: formData.permission_name,
                no_permission: String(formData.no_permission),
                time_zone: formData.time_zone,
                config_type: formData.config_type,
                org_id,
            };

            const res = await createPermission(payload);
            if (res.success) {
                await fetchPermissions();
                setShowAdd(false);
            } else {
                alert(res.message || "Failed to create permission");
            }
        } catch (err) {
            console.error("Add permission error: ", err);
            alert("Something went wrong while adding permission");
        }
    };

   const handleEdit = async (formData: any) => {
    if (!selectedItem) return;

    try {
        const payload = {
            id: selectedItem.id,
            name: formData.permission_name,
            no_of_permission: String(formData.no_permission),
            time_zone: formData.time_zone,   
            config_type: formData.config_type,
            org_id,
        };

        console.log("Edit Payload:", payload);

        const res = await updatePermission(payload);

        if (res?.success) {
            await fetchPermissions();
            setShowEdit(false);
        } else {
            alert(res?.message || "Failed to update permission");
        }
    } catch (err) {
        console.error("Edit permission error:", err);
        alert("Something went wrong while updating permission");
    }
};




    const handleDelete = async () => {
        if (!selectedItem) return;

        try {
            const res = await deletePermission(selectedItem.id, org_id);
            if (res.success) {
                await fetchPermissions();
                setShowDelete(false);
                setSelectedItem(null);
            } else {
                alert(res.message || "Failed to delete permission");
            }
        } catch (err) {
            console.error("Delete permission error: ", err);
            // if axios error, show server message if possible
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const e: any = err;
            const serverMessage =
                e?.response?.data?.message || e?.message || "Something went wrong while deleting permission";
            alert(serverMessage);
        }
    };

    useEffect(() => {
        fetchPermissions();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const tableRows = permissionData.map((d, i) => ({
        ...d,
        sno: (page - 1) * itemsPerPage + (i + 1),
        actions: renderActions(d),
    }));

    const totalPages = Math.max(1, Math.ceil((permissionData.length || 0) / itemsPerPage));

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-6 py-6">
            <div className="max-w-7xl mx-auto">
                {/* HEADER */}
                <div className="bg-white dark:bg-gray-800 px-6 py-4 rounded-lg shadow-sm border mb-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Permission List</h2>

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

                {/* TABLE SECTION */}
                <div className="bg-white dark:bg-gray-800 px-6 py-4 rounded-lg shadow-sm border">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Permissions</h2>

                        <button
                            onClick={() => setShowAdd(true)}
                            className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                        >
                            <ArrowBigDownDash size={18} /> Add Permission
                        </button>
                    </div>

                    <PermissionAddModal isOpen={showAdd} onClose={() => setShowAdd(false)} onSubmit={handleAdd} />

             
                    <PermissionEditModal
                        isOpen={showEdit}
                        onClose={() => setShowEdit(false)}
                        onSubmit={handleEdit}
                        initialData={{
                            permission_name: selectedItem?.name || "",
                            no_permission: selectedItem?.no_of_permission || "",
                            time_zone: selectedItem?.timezone_type || "Date",  
                            config_type: selectedItem?.config_type?.toString() || "1",
                        }}
                    />



                    <DeleteModal
                        isOpen={showDelete}
                        onClose={() => setShowDelete(false)}
                        onConfirm={handleDelete}
                        title="Delete Permission"
                        message={`Are you sure you want to delete "${selectedItem?.name || ""}"?`}
                        itemName={selectedItem?.name || ""}
                    />


                   
                    <TableComponent
                        tableId="permission-table-details"
                        columns={columns}
                        data={tableRows}
                        currentPage={page}
                        totalPages={totalPages}
                        itemsPerPage={itemsPerPage}
                        onPageChange={(p) => setPage(p)}
                        onItemsPerPageChange={(limit) => {
                            setItemsPerPage(limit);
                            setPage(1);
                        }}
                        loading={loading}
                    />
                </div>
            </div>
        </div>
    );
};

export default PermissionList;