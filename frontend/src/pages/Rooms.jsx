import { useCallback, useEffect, useState } from "react";
import Avatar from "../components/ui/Avatar";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import { useAuth } from "../context/useAuth";
import {
  createRoom,
  deleteRoom,
  getRoomDetails,
  joinRoom,
  removeRoomMember,
  updateRoomMemberRole,
  updateRoomName,
} from "../services/roomService";
import { formatDateTime, formatRole } from "../utils/formatters";
import householdBannerImg from "../assets/images/household-banner.jpg";

export default function Rooms() {
  const { user, rooms, refreshAuth } = useAuth();
  const [roomName, setRoomName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [statusMessage, setStatusMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [renameValue, setRenameValue] = useState("");
  const [loadingMembers, setLoadingMembers] = useState(false);

  const loadRoomDetail = useCallback(async (roomId) => {
    setLoadingMembers(true);
    try {
      const data = await getRoomDetails(roomId);
      setSelectedRoom(data.room);
      setRenameValue(data.room.room_name);
      setMembers(Array.isArray(data.members) ? data.members : []);
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setLoadingMembers(false);
    }
  }, []);

  useEffect(() => {
    if (rooms.length === 0 || selectedRoom) return undefined;
    let active = true;

    getRoomDetails(rooms[0].id)
      .then((data) => {
        if (!active) return;
        setSelectedRoom(data.room);
        setRenameValue(data.room.room_name);
        setMembers(Array.isArray(data.members) ? data.members : []);
      })
      .catch((err) => {
        if (active) setStatusMessage({ type: "error", text: err.message });
      });

    return () => {
      active = false;
    };
  }, [rooms, selectedRoom]);

  async function handleCreateRoom(e) {
    e.preventDefault();
    const trimmed = roomName.trim();
    if (trimmed.length < 2) {
      setStatusMessage({
        type: "error",
        text: "Room name must be at least 2 characters.",
      });
      return;
    }

    setSubmitting(true);
    setStatusMessage(null);
    try {
      const data = await createRoom(trimmed);
      setRoomName("");
      await refreshAuth();
      await loadRoomDetail(data.room.id);
      setStatusMessage({
        type: "success",
        text: `Created room "${data.room.room_name}" (Code: ${data.room.room_code}).`,
      });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleJoinRoom(e) {
    e.preventDefault();
    const normalized = roomCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(normalized)) {
      setStatusMessage({
        type: "error",
        text: "Room code must be 6 alphanumeric characters.",
      });
      return;
    }

    setSubmitting(true);
    setStatusMessage(null);
    try {
      const data = await joinRoom(normalized);
      setRoomCode("");
      await refreshAuth();
      await loadRoomDetail(data.room.id);
      setStatusMessage({
        type: "success",
        text: `Joined room "${data.room.room_name}".`,
      });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRenameRoom(e) {
    e.preventDefault();
    if (!selectedRoom || renameValue.trim().length < 2) {
      setStatusMessage({
        type: "error",
        text: "Room name must be at least 2 characters.",
      });
      return;
    }

    try {
      const data = await updateRoomName(selectedRoom.id, renameValue.trim());
      await refreshAuth();
      setSelectedRoom(data.room);
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleDeleteRoom() {
    if (!selectedRoom) return;
    try {
      const data = await deleteRoom(selectedRoom.id);
      setSelectedRoom(null);
      setMembers([]);
      await refreshAuth();
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleToggleMemberRole(member) {
    if (!selectedRoom) return;
    const nextRole = member.role === "admin" ? "member" : "admin";
    try {
      await updateRoomMemberRole(selectedRoom.id, member.id, nextRole);
      await loadRoomDetail(selectedRoom.id);
      await refreshAuth();
      setStatusMessage({
        type: "success",
        text: `Updated ${member.full_name} to ${formatRole(nextRole)}.`,
      });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  async function handleRemoveMember(member) {
    if (!selectedRoom) return;
    try {
      const data = await removeRoomMember(selectedRoom.id, member.id);
      await refreshAuth();
      if (member.id === user?.id) {
        setSelectedRoom(null);
        setMembers([]);
      } else {
        await loadRoomDetail(selectedRoom.id);
      }
      setStatusMessage({ type: "success", text: data.message });
    } catch (err) {
      setStatusMessage({ type: "error", text: err.message });
    }
  }

  const isSelectedRoomAdmin =
    selectedRoom?.my_role === "admin" || user?.role === "admin";

  return (
    <div className="w-full space-y-6">
      <div className="grid overflow-hidden rounded-2xl border border-stone-200 bg-white lg:grid-cols-12">
        <div className="p-6 sm:p-8 lg:col-span-8">
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            Households &amp; Access Control
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            Rooms &amp; Members
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-600">
            Create a shared flat, join with a 6-character code, or manage
            household members. Room Admins can rename rooms, update member
            roles, remove members, or delete rooms.
          </p>
        </div>
        <div className="hidden lg:col-span-4 lg:block">
          <img
            src={householdBannerImg}
            alt="Shared flat keys and notebook"
            className="h-44 w-full object-cover"
          />
        </div>
      </div>

      <Alert type={statusMessage?.type}>{statusMessage?.text}</Alert>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold text-stone-900">Create a room</h2>
          <p className="mt-1 text-xs text-stone-500">
            You become the Room Admin and receive a shareable 6-character code.
          </p>
          <form onSubmit={handleCreateRoom} className="mt-4 flex flex-col gap-3">
            <Input
              id="roomName"
              label="Room name"
              placeholder="Flat 4B - Baneshwor"
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
            />
            <Button type="submit" disabled={submitting}>
              Create room
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-stone-900">Join a room</h2>
          <p className="mt-1 text-xs text-stone-500">
            Enter the 6-character room code shared by your flatmate.
          </p>
          <form onSubmit={handleJoinRoom} className="mt-4 flex flex-col gap-3">
            <Input
              id="roomCode"
              label="Room code"
              placeholder="RM4B27"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
            />
            <Button type="submit" variant="outline" disabled={submitting}>
              Join room
            </Button>
          </form>
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <h2 className="text-base font-bold text-stone-900">
            Your Rooms ({rooms.length})
          </h2>

          {rooms.length === 0 ? (
            <p className="mt-3 text-sm text-stone-500">
              No rooms joined yet. Create or join one above.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {rooms.map((room) => {
                const active = selectedRoom?.id === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => loadRoomDetail(room.id)}
                    className={`w-full rounded-xl border p-4 text-left transition-colors ${
                      active
                        ? "border-brand-600 bg-brand-50/70"
                        : "border-stone-200 bg-white hover:bg-canvas"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-stone-900">
                        {room.room_name}
                      </span>
                      <Badge variant={room.role === "admin" ? "brand" : "neutral"}>
                        {formatRole(room.role)}
                      </Badge>
                    </div>
                    <p className="mt-1.5 font-mono text-xs text-stone-600">
                      Code: {room.room_code} • {room.member_count}{" "}
                      {room.member_count === 1 ? "member" : "members"}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="xl:col-span-7">
          {!selectedRoom ? (
            <p className="text-sm text-stone-500">
              Select a room on the left to inspect members and manage settings.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col gap-3 border-b border-stone-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">
                    {selectedRoom.room_name}
                  </h2>
                  <p className="text-xs text-stone-500">
                    Code: <span className="font-mono font-semibold">{selectedRoom.room_code}</span>{" "}
                    • Created {formatDateTime(selectedRoom.created_at)}
                  </p>
                </div>
                {isSelectedRoomAdmin && (
                  <Button
                    type="button"
                    variant="outline"
                    className="border-red-300 text-red-700 hover:bg-red-50"
                    onClick={handleDeleteRoom}
                  >
                    Delete room
                  </Button>
                )}
              </div>

              {isSelectedRoomAdmin && (
                <form
                  onSubmit={handleRenameRoom}
                  className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-canvas p-4 sm:flex-row sm:items-end"
                >
                  <div className="flex-1">
                    <Input
                      id="renameRoom"
                      label="Rename room (Room Admin)"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                    />
                  </div>
                  <Button type="submit">Save name</Button>
                </form>
              )}

              <div>
                <h3 className="text-sm font-bold text-stone-900">
                  Roommates ({members.length})
                </h3>
                {loadingMembers ? (
                  <p className="mt-2 text-xs text-stone-500">Loading members...</p>
                ) : (
                  <div className="mt-3 divide-y divide-stone-100">
                    {members.map((member) => {
                      const isCreator = member.id === selectedRoom.created_by;
                      const isSelf = member.id === user?.id;
                      return (
                        <div
                          key={member.id}
                          className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <Avatar
                              src={member.profile_picture}
                              name={member.full_name}
                              size="md"
                            />
                            <div>
                              <p className="text-sm font-semibold text-stone-900">
                                {member.full_name} {isSelf && "(You)"}
                              </p>
                              <p className="text-xs text-stone-500">
                                {member.email}
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <Badge
                              variant={
                                member.role === "admin" ? "brand" : "neutral"
                              }
                            >
                              {formatRole(member.role)}
                            </Badge>
                            {isSelectedRoomAdmin && !isCreator && (
                              <Button
                                type="button"
                                variant="ghost"
                                className="min-h-9 px-2.5 text-xs"
                                onClick={() => handleToggleMemberRole(member)}
                              >
                                {member.role === "admin"
                                  ? "Make Member"
                                  : "Make Admin"}
                              </Button>
                            )}
                            {!isCreator && (isSelectedRoomAdmin || isSelf) && (
                              <Button
                                type="button"
                                variant="ghost"
                                className="min-h-9 px-2.5 text-xs text-red-600 hover:bg-red-50"
                                onClick={() => handleRemoveMember(member)}
                              >
                                {isSelf ? "Leave" : "Remove"}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
