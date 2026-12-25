import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Avatar from "../components/ui/Avatar";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Select from "../components/ui/Select";
import { useAuth } from "../context/useAuth";
import { getRoomBalances } from "../services/roomService";
import { formatCurrency } from "../utils/formatters";

export default function Balances() {
  const { user, rooms } = useAuth();
  const [selectedRoomId, setSelectedRoomId] = useState(() =>
    rooms[0] ? String(rooms[0].id) : "",
  );
  const [balanceData, setBalanceData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const targetRoomId = selectedRoomId || (rooms[0] ? String(rooms[0].id) : "");
    if (!targetRoomId) return undefined;

    let active = true;
    Promise.resolve().then(() => {
      if (active) setLoading(true);
    });

    getRoomBalances(targetRoomId)
      .then((data) => {
        if (active) setBalanceData(data);
      })
      .catch(() => {
        if (active) setBalanceData(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedRoomId, rooms]);

  const myBalanceRow = (balanceData?.member_balances || []).find(
    (item) => item.user_id === user?.id,
  );
  const myNet = myBalanceRow ? myBalanceRow.net_balance : 0;
  const youAreOwed = myNet > 0 ? myNet : 0;
  const youOwe = myNet < 0 ? Math.abs(myNet) : 0;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-widest text-brand-700 uppercase">
            Live Settlement Summary
          </p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900 sm:text-3xl">
            Balance Dashboard
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Net balances computed from all room expenses minus paid settlements.
          </p>
        </div>

        {rooms.length > 0 && (
          <div className="w-full sm:w-72">
            <Select
              id="balanceRoom"
              label="Room"
              value={selectedRoomId || String(rooms[0]?.id || "")}
              onChange={(e) => setSelectedRoomId(e.target.value)}
            >
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.room_name} ({room.room_code})
                </option>
              ))}
            </Select>
          </div>
        )}
      </div>

      {rooms.length === 0 ? (
        <Card>
          <p className="text-sm text-stone-600">
            Create or join a room on{" "}
            <Link
              to="/rooms"
              className="font-semibold text-brand-700 hover:underline"
            >
              Rooms &amp; Members
            </Link>{" "}
            to calculate live roommate balances.
          </p>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-xs font-semibold text-stone-500 uppercase">
                Total Room Spending
              </p>
              <p className="mt-2 text-2xl font-bold text-stone-900">
                {loading
                  ? "Calculating..."
                  : formatCurrency(balanceData?.total_spent || 0)}
              </p>
            </Card>
            <Card>
              <p className="text-xs font-semibold text-stone-500 uppercase">
                You Are Owed
              </p>
              <p className="mt-2 text-2xl font-bold text-emerald-700">
                {formatCurrency(youAreOwed)}
              </p>
            </Card>
            <Card>
              <p className="text-xs font-semibold text-stone-500 uppercase">
                You Owe
              </p>
              <p className="mt-2 text-2xl font-bold text-rose-700">
                {formatCurrency(youOwe)}
              </p>
            </Card>
          </div>

          <div className="grid gap-6 xl:grid-cols-12">
            <Card className="xl:col-span-6">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h2 className="text-base font-bold text-stone-900">
                  Who owes whom
                </h2>
                <Button as={Link} to="/settlements" variant="outline" className="min-h-9 px-3 text-xs">
                  Record settlement
                </Button>
              </div>

              {(balanceData?.transfers || []).length === 0 ? (
                <p className="mt-4 text-sm text-stone-500">
                  Everyone in this room is settled up.
                </p>
              ) : (
                <div className="mt-4 divide-y divide-stone-100">
                  {balanceData.transfers.map((transfer, index) => (
                    <div
                      key={`${transfer.from_user}-${transfer.to_user}-${index}`}
                      className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-stone-900">
                          {transfer.from_name} &rarr; {transfer.to_name}
                        </p>
                        <p className="text-xs text-stone-500">
                          Suggested payback transfer
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-rose-700">
                          {formatCurrency(transfer.amount)}
                        </span>
                        <Button
                          as={Link}
                          to="/settlements"
                          variant="outline"
                          className="min-h-9 px-3 text-xs"
                        >
                          Settle up
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="xl:col-span-6">
              <h2 className="border-b border-stone-100 pb-4 text-base font-bold text-stone-900">
                Roommate Net Breakdown
              </h2>
              <div className="mt-4 divide-y divide-stone-100">
                {(balanceData?.member_balances || []).map((member) => (
                  <div
                    key={member.user_id}
                    className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={member.profile_picture}
                        name={member.full_name}
                        size="md"
                      />
                      <div>
                        <p className="text-sm font-semibold text-stone-900">
                          {member.full_name}
                        </p>
                        <p className="text-xs text-stone-500">
                          Paid {formatCurrency(member.total_paid)} • Share{" "}
                          {formatCurrency(member.total_share)}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={
                        member.net_balance > 0
                          ? "success"
                          : member.net_balance < 0
                            ? "danger"
                            : "neutral"
                      }
                    >
                      {member.net_balance >= 0 ? "+" : "-"}
                      {formatCurrency(Math.abs(member.net_balance))}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
