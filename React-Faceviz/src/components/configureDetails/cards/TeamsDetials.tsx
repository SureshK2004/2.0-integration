// src/pages/TeamDetails.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import TableComponent from "@/components/common/TableComponent";
import AddModal from "./AddModal";
import EditModal from "./EditModal";
import DeleteModal from "./DeleteModal";
import ViewMembersModal from "./ViewMembersModal";
import UploadModal from "./UploadModal";

import {
  ArrowLeft,
  ArrowBigDownDash,
  Download,
  Upload,
  Edit,
  Trash2,
  Eye,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

import {
  getTeams,
  getViewMembers,
  createTeamWithMembers,
  updateTeamWithMembers,
  addTeamMembers,
  removeTeamMembers,
  deleteTeamAndUnlinkMember,
  getuserlist, 
} from "@/api/teamlistApi";

type Team = {
  id: number;
  teamName: string;
  count?: number;
  members?: Array<{ user_id?: number; emp_id?: string; name?: string }>;
};

const TeamDetails: React.FC = () => {
  const navigate = useNavigate();

  // list + pagination
  const [teamData, setTeamData] = useState<Team[]>([]);
  const [page, setPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(5);

  // modals
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [showEdit, setShowEdit] = useState<boolean>(false);
  const [showDelete, setShowDelete] = useState<boolean>(false);
  const [showUpload, setShowUpload] = useState<boolean>(false);
  const [showViewMembers, setShowViewMembers] = useState<boolean>(false);

  // selection / view members
  const [selectedItem, setSelectedItem] = useState<Team | null>(null);
  const [viewMembers, setViewMembers] = useState<Array<any>>([]);

  // userlist for dropdown
  const [userList, setUserList] = useState<Array<{ id: number; name: string }>>([]);

  // loading
  const [loading, setLoading] = useState<boolean>(false);

  // org id (from your cURL examples)
  const org_id = 3;

  const columns = [
    { key: "sno", label: "S.No" },
    { key: "teamName", label: "Team" },
    { key: "addMembers", label: "Add Members" },
    { key: "viewMembers", label: "View / Remove Members" },
    { key: "actions", label: "Actions" },
  ];

  // fetch teams
  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await getTeams(org_id);
      const results = res?.results || [];
      const mapped = results.map((t: any) => ({
        id: t.team_id,
        teamName: t.team_name,
        count: t.count || (t.users?.length ?? 0),
        members: t.users || [],
      }));
      setTeamData(mapped);
    } catch (err) {
      console.error("fetchTeams error:", err);
      setTeamData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // open view members modal and fetch members
  const openViewMembers = async (team: Team) => {
    setSelectedItem(team);
    setShowViewMembers(true);

    try {
      const res = await getViewMembers(org_id, team.id);
      const members = res?.data || team.members || [];
      setViewMembers(members);
    } catch (err) {
      console.error("getViewMembers error:", err);
      setViewMembers(team.members || []);
    }
  };

  // create team
  const handleAdd = async (formData: any) => {
    try {
      const team_name = formData.teamName || formData.team_name || "";
      if (!team_name) {
        alert("Team name required");
        return;
      }
      await createTeamWithMembers(org_id, team_name, formData.emp_Id);
      setShowAdd(false);
      await fetchTeams();
    } catch (err) {
      console.error("createTeam error:", err);
      alert("Failed to create team");
    }
  };

  // edit team
  const handleEdit = async (formData: any) => {
    if (!selectedItem) return;
    try {
      const team_name = formData.teamName || formData.team_name || selectedItem.teamName;
      await updateTeamWithMembers(org_id, selectedItem.id, team_name, formData.emp_Id);
      setShowEdit(false);
      setSelectedItem(null);
      await fetchTeams();
    } catch (err) {
      console.error("updateTeam error:", err);
      alert("Failed to update team");
    }
  };

  // delete team
  const handleDelete = async () => {
    if (!selectedItem) return;
    try {
      await deleteTeamAndUnlinkMember(org_id, selectedItem.id);
      setShowDelete(false);
      setSelectedItem(null);
      await fetchTeams();
    } catch (err) {
      console.error("deleteTeam error:", err);
      alert("Failed to delete team");
    }
  };

  // add members to selected team (formData comes from AddModal)
  const handleAddMembers = async (formData: any) => {
    if (!selectedItem) return;

    try {
      let arr: string[] = [];

      // If AddModal returns multiple select values ("Full Name - empId")
      if (Array.isArray(formData.add_emp)) {
        // each option is like "Full Name - empId" because backend returns name that way
        arr = formData.add_emp.map((v: string) => {
          // split by " - " and take the last segment as empId
          const parts = v.split(" - ");
          return parts[parts.length - 1].trim();
        });
      } else if (typeof formData.add_emp === "string") {
        // If single comma separated string provided
        arr = formData.add_emp
          .split(",")
          .map((s: string) => s.trim())
          .filter(Boolean);
      } else if (formData.employee) {
        arr = [String(formData.employee)];
      } else if (formData.emp_Id) {
        arr = [String(formData.emp_Id)];
      }

      if (arr.length === 0) {
        alert("Please select employees to add.");
        return;
      }

      await addTeamMembers(org_id, selectedItem.id, arr);
      setShowAdd(false);
      setSelectedItem(null);
      await fetchTeams();
    } catch (err) {
      console.error("addTeamMembers error:", err);
      alert("Failed to add members");
    }
  };

  // remove members
  const handleRemoveMembers = async (emp_ids: string[] | string) => {
    if (!selectedItem) return;
    try {
      const arr = Array.isArray(emp_ids) ? emp_ids : [emp_ids];
      await removeTeamMembers(org_id, selectedItem.id, arr);
      // refresh view members and teams
      const res = await getViewMembers(org_id, selectedItem.id);
      setViewMembers(res?.data || []);
      await fetchTeams();
    } catch (err) {
      console.error("removeTeamMembers error:", err);
      alert("Failed to remove members");
    }
  };

  // fetch user list for dropdown (called when opening Add Members)
  const fetchUserList = async () => {
    try {
      const users = await getuserlist(org_id);
      // users array items: { id, name } where name is "Full Name - emp_Id"
      setUserList(users || []);
    } catch (err) {
      console.error("getuserlist error:", err);
      setUserList([]);
    }
  };

  // table render helpers
  const renderAddMembers = (row: Team) => (
    <Button
      variant="outline"
      size="sm"
      onClick={async () => {
        setSelectedItem(row);
        // fetch user list before opening modal
        await fetchUserList();
        setShowAdd(true);
      }}
      className="bg-gray-100 dark:bg-gray-800 text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-gray-700"
    >
      <Plus className="w-4 h-4 mr-1" /> Add
    </Button>
  );

  const renderViewMembers = (row: Team) => (
    <Button
      variant="outline"
      size="sm"
      onClick={() => openViewMembers(row)}
      className="bg-gray-100 dark:bg-gray-800 text-blue-600 border-blue-600 hover:bg-blue-50 dark:hover:bg-gray-700"
    >
      <Eye className="w-4 h-4 mr-1" /> View / Remove
    </Button>
  );

  const renderActions = (row: Team) => (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setSelectedItem(row);
          setShowEdit(true);
        }}
        className="bg-gray-200 dark:bg-gray-800 text-green-600 border-green-600"
      >
        <Edit className="w-4 h-4" />
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setSelectedItem(row);
          setShowDelete(true);
        }}
        className="bg-gray-200 dark:bg-gray-800 text-red-600 border-red-600"
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );

  // member modal table columns & actions (for ViewMembersModal)
  const memberColumns = [
    { key: "sno", label: "S.No" },
    { key: "emp_id", label: "Employee ID" },
    { key: "name", label: "Full Name" },
    { key: "actions", label: "Action" },
  ];

  const renderMemberActions = (row: any) => (
    <Button
      variant="outline"
      size="sm"
      className="bg-gray-100 dark:bg-gray-800 text-red-600 border-red-600"
      onClick={() => handleRemoveMembers(String(row.emp_id))}
    >
      <Trash2 className="w-4 h-4 mr-1" /> Remove
    </Button>
  );

  const tableRows = teamData.map((d, i) => ({
    ...d,
    sno: (page - 1) * itemsPerPage + (i + 1),
    addMembers: renderAddMembers(d),
    viewMembers: renderViewMembers(d),
    actions: renderActions(d),
  }));

  const totalPages = Math.max(1, Math.ceil((teamData.length || 0) / itemsPerPage));

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 px-6 py-6">
      <div className="max-w-7xl mx-auto">
        {/* header */}
        <div className="bg-white dark:bg-gray-800 px-6 py-4 rounded-lg shadow-sm border mb-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Team Details</h2>
            <div className="flex items-center gap-3">
              <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm">
                <ArrowLeft size={18} /> Back
              </button>
              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* main card */}
        <div className="bg-white dark:bg-gray-800 px-6 py-4 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Teams</h2>

            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm">
                <Download size={18} /> Download Template
              </button>

              <button onClick={() => setShowUpload(true)} className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm">
                <Upload size={18} /> Upload Excel
              </button>

              <UploadModal
                title="Upload Team Excel"
                isOpen={showUpload}
                onClose={() => setShowUpload(false)}
                onSubmit={(file) => {
                  console.log("Upload file (implement upload endpoint):", file);
                }}
              />

              <button
                onClick={() => {
                  setSelectedItem(null);
                  setShowAdd(true);
                }}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
              >
                <ArrowBigDownDash size={18} /> Add Team
              </button>
            </div>
          </div>

          <TableComponent
            tableId="team-details-table"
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

        {/* Add Modal - create team OR add members */}
        <AddModal
          title={selectedItem ? `Add Members to ${selectedItem.teamName}` : "Add Team"}
          isOpen={showAdd}
          onClose={() => {
            setShowAdd(false);
            setSelectedItem(null);
          }}
          onSubmit={(data) => {
            if (selectedItem) {
              handleAddMembers(data);
            } else {
              handleAdd(data);
            }
          }}
          fields={
            selectedItem
              ? [
                  {
                    label: "Select Employees",
                    key: "add_emp",
                    type: "select",
                    options: userList.map((u) => u.name), // "Full Name - emp_Id"
                    multiple: true,
                  },
                ]
              : [{ label: "Team Name", key: "teamName" }]
          }
        />

        {/* Edit Modal */}
        <EditModal
          title="Edit Team"
          isOpen={showEdit}
          onClose={() => {
            setShowEdit(false);
            setSelectedItem(null);
          }}
          onSubmit={handleEdit}
          fields={[{ label: "Team Name", key: "teamName" }]}
          initialData={selectedItem ? { teamName: selectedItem.teamName } : {}}
        />

        {/* Delete Modal */}
        <DeleteModal
          isOpen={showDelete}
          onClose={() => {
            setShowDelete(false);
            setSelectedItem(null);
          }}
          onConfirm={handleDelete}
          title="Delete Team"
          message={`Are you sure you want to delete "${selectedItem?.teamName || ""}"?`}
          itemName={selectedItem?.teamName || ""}
        />

        {/* View Members Modal */}
        <ViewMembersModal
          isOpen={showViewMembers}
          onClose={() => {
            setShowViewMembers(false);
            setSelectedItem(null);
            setViewMembers([]);
          }}
          members={viewMembers.map((m, idx) => ({
            // normalize to expected column keys
            sno: idx + 1,
            emp_id: m.emp_id || m.empId || (m.name ? m.name.split(" - ").pop() : ""),
            name: m.name?.split?.(" - ")?.[0] || m.name || "",
          }))}
          columns={memberColumns}
          renderActions={renderMemberActions}
        />
      </div>
    </div>
  );
};

export default TeamDetails;
