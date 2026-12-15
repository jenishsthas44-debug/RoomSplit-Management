import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import { useAuth } from "../context/useAuth";
import { apiRequest } from "../utils/api";
import { formatDateTime, formatRole } from "../utils/formatters";

export default function Dashboard() {
  const { user, rooms, refreshAuth, logout } = useAuth();
  const navigate = useNavigate();

  const [roomName, setRoomName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [roomStatus, setRoomStatus] = useState(null);
  const [submittingRoom, setSubmittingRoom] = useState(false);

  const [selectedRoom, setSelectedRoom] = useState(null);
  const [roomMembers, setRoomMembers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  async function handleCreateRoom(e) {
    e.preventDefault();
    const trimmed = roomName.trim();
    if (trimmed.length < 2) {
      setRoomStatus({
        type: "error",
        text: "Room name must be at least 2 characters.",
      });
      return;
    }

    setSubmittingRoom(true);
    setRoomStatus(null);
    try {
      const data = await apiRequest("/api/rooms", {
        method: "POST",
        body: JSON.stringify({ room_name: trimmed }),
      });
      setRoomName("");
      await refreshAuth();
      setRoomStatus({
        type: "success",
        text: `Created room "${data.room.room_name}" (Code: ${data.room.room_code}).`,
      });
    } catch (err) {
      setRoomStatus({ type: "error", text: err.message });
    } finally {
      setSubmittingRoom(false);
    }
  }

  async function handleJoinRoom(e) {
    e.preventDefault();
    const normalized = roomCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{6}$/.test(normalized)) {
      setRoomStatus({
        type: "error",
        text: "Room code must be 6 alphanumeric characters.",
      });
      return;
    }

    setSubmittingRoom(true);
    setRoomStatus(null);
    try {
      const data = await apiRequest("/api/rooms/join", {
        method: "POST",
        body: JSON.stringify({ room_code: normalized }),
      });
      setRoomCode("");
      await refreshAuth();
      setRoomStatus({
        type: "success",
        text: `Joined room "${data.room.room_name}" successfully.`,
      });
    } catch (err) {
      setRoomStatus({ type: "error", text: err.message });
    } finally {
      setSubmittingRoom(false);
    }
  }

  async function handleViewMembers(roomId) {
    if (selectedRoom?.id === roomId) {
      setSelectedRoom(null);
      setRoomMembers([]);
      return;
    }

    setLoadingMembers(true);
    try {
      const data = await apiRequest(`/api/rooms/${roomId}`);
      setSelectedRoom(data.room);
      setRoomMembers(Array.isArray(data.members) ? data.members : []);
    } catch (err) {
      setRoomStatus({ type: "error", text: err.message });
    } finally {
      setLoadingMembers(false);
    }
  }

  const displayRole = formatRole(user?.role);
  const createdAtFormatted = formatDateTime(user?.created_at);

  return (
    <Container className="py-10">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">
            Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            Welcome, {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Your RoomSplit account overview and household workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button as={Link} to="/expenses/new">
            Add expense
          </Button>
          <Button type="button" variant="outline" onClick={handleLogout}>
            Log out
          </Button>
        </div>
      </div>

      <section aria-label="Quick navigation" className="mt-6 flex flex-wrap gap-2">
        <Button as={Link} to="/expenses" variant="outline" className="min-h-9 px-3.5 text-xs">
          Expense History (CRUD)
        </Button>
        <Button as={Link} to="/balances" variant="outline" className="min-h-9 px-3.5 text-xs">
          Balance Dashboard
        </Button>
        <Button as={Link} to="/settlements" variant="outline" className="min-h-9 px-3.5 text-xs">
          Settlements
        </Button>
        <Button as={Link} to="/reports" variant="outline" className="min-h-9 px-3.5 text-xs">
          Monthly Reports
        </Button>
        <Button as={Link} to="/reminders" variant="outline" className="min-h-9 px-3.5 text-xs">
          Bill Reminders
        </Button>
      </section>

      <section aria-label="Account summary" className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            User name
          </p>
          <p className="mt-2 text-lg font-bold text-slate-900">
            {user?.full_name}
          </p>
          <p className="mt-1 text-xs text-slate-500">{user?.email}</p>
        </Card>

        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Role
          </p>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700 ring-1 ring-brand-200">
              {displayRole}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {rooms.some((room) => room.role === "admin")
              ? "Room Admin in at least one household"
              : "Standard RoomSplit account"}
          </p>
        </Card>

        <Card>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Created at
          </p>
          <p className="mt-2 text-base font-bold text-slate-900">
            {createdAtFormatted}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Account registration date &amp; time
          </p>
        </Card>
      </section>

      <Card className="mt-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Account Details
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Verified profile information returned by the RoomSplit backend.
        </p>

        <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <dt className="text-xs font-medium text-slate-500 uppercase">
              User Name
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {user?.full_name}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 uppercase">
              Role
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {displayRole}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 uppercase">
              Email Address
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {user?.email}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500 uppercase">
              Date &amp; Time Created
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {createdAtFormatted}
            </dd>
          </div>
        </dl>
      </Card>

      <section aria-label="Household rooms" className="mt-8">
        <div className="mb-4 flex flex-col gap-1">
          <h2 className="text-xl font-bold text-slate-900">Your Household</h2>
          <p className="text-sm text-slate-600">
            Create a new room or join your roommates with a 6-character code.
          </p>
        </div>

        <div className="mb-4">
          <Alert type={roomStatus?.type}>{roomStatus?.text}</Alert>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h3 className="text-base font-semibold text-slate-900">
              Create a room
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              You become the room admin and receive a shareable room code.
            </p>
            <form onSubmit={handleCreateRoom} className="mt-4 flex flex-col gap-3">
              <Input
                id="roomName"
                name="roomName"
                label="Room name"
                placeholder="Flat 4B - Baneshwor"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
              />
              <Button type="submit" disabled={submittingRoom}>
                Create room
              </Button>
            </form>
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-slate-900">
              Join a room
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Ask your roommate for the 6-character room code.
            </p>
            <form onSubmit={handleJoinRoom} className="mt-4 flex flex-col gap-3">
              <Input
                id="roomCode"
                name="roomCode"
                label="Room code"
                placeholder="RM4B27"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              />
              <Button type="submit" variant="outline" disabled={submittingRoom}>
                Join room
              </Button>
            </form>
          </Card>
        </div>

        <Card className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              Joined Rooms ({rooms.length})
            </h3>
          </div>

          {rooms.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500">
              You have not joined any rooms yet. Create or join a room above to
              get started.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-slate-100">
              {rooms.map((room) => (
                <div
                  key={room.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-slate-900">
                        {room.room_name}
                      </p>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
                        {room.room_code}
                      </span>
                      <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700">
                        {formatRole(room.role)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {room.member_count}{" "}
                      {room.member_count === 1 ? "roommate" : "roommates"} • Joined{" "}
                      {formatDateTime(room.joined_on)}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => handleViewMembers(room.id)}
                  >
                    {selectedRoom?.id === room.id
                      ? "Hide members"
                      : "View members"}
                  </Button>
                </div>
              ))}
            </div>
          )}

          {loadingMembers && (
            <p className="mt-4 text-xs text-slate-500">
              Loading room members...
            </p>
          )}

          {selectedRoom && !loadingMembers && (
            <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-sm font-semibold text-slate-900">
                Members in {selectedRoom.room_name}
              </p>
              <ul className="mt-3 divide-y divide-slate-200">
                {roomMembers.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between py-2 text-sm first:pt-0 last:pb-0"
                  >
                    <div>
                      <span className="font-medium text-slate-900">
                        {member.full_name}
                      </span>
                      <span className="ml-2 text-xs text-slate-500">
                        {member.email}
                      </span>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-brand-700 ring-1 ring-slate-200">
                      {formatRole(member.role)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </section>
    </Container>
  );
}
