import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Complaint } from '../../types'
import { formatDate } from '../../lib/format'
import { StatusBadge } from '../ui/StatusBadge'
import { UrgencyBadge } from '../ui/UrgencyBadge'

interface ComplaintTableProps {
  complaints: Complaint[]
  renderActions?: (complaint: Complaint) => ReactNode
}

function MobileComplaintSummary({ complaint }: { complaint: Complaint }) {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-brand">
          {complaint.ticket_code}
        </span>
        <StatusBadge status={complaint.status} label={complaint.status_label} />
      </div>
      <p className="mt-2 text-sm font-semibold text-ink">{complaint.item_name}</p>
      <p className="mt-0.5 text-xs text-body">
        {complaint.room?.name ?? '-'}
        {complaint.room?.location_detail
          ? ` - ${complaint.room.location_detail}`
          : ''}
      </p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <UrgencyBadge urgency={complaint.urgency} label={complaint.urgency_label} />
        <span className="text-xs text-body">{formatDate(complaint.created_at)}</span>
      </div>
    </>
  )
}

export function ComplaintTable({ complaints, renderActions }: ComplaintTableProps) {
  const navigate = useNavigate()

  return (
    <>
      <div className="divide-y divide-line md:hidden">
        {complaints.map((complaint) =>
          renderActions ? (
            <div key={complaint.id} className="p-4">
              <Link
                to={`/complaints/${complaint.id}`}
                className="block rounded-md transition-colors hover:bg-slate-50/80"
              >
                <MobileComplaintSummary complaint={complaint} />
              </Link>
              <div
                className="mt-3 border-t border-line pt-3"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
              >
                {renderActions(complaint)}
              </div>
            </div>
          ) : (
            <Link
              key={complaint.id}
              to={`/complaints/${complaint.id}`}
              className="block p-4 transition-colors hover:bg-slate-50/80"
            >
              <MobileComplaintSummary complaint={complaint} />
            </Link>
          ),
        )}
      </div>

      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[860px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-slate-50/80">
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                Tiket
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                Barang
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                Ruangan
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                Status
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                Urgensi
              </th>
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                Tanggal
              </th>
              {renderActions ? (
                <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-body">
                  Aksi
                </th>
              ) : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {complaints.map((complaint) => (
              <tr
                key={complaint.id}
                tabIndex={0}
                onClick={() => navigate(`/complaints/${complaint.id}`)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault()
                    navigate(`/complaints/${complaint.id}`)
                  }
                }}
                className="cursor-pointer transition-colors hover:bg-slate-50/80 focus:bg-slate-50/80 focus:outline-none"
              >
                <td className="px-4 py-3">
                  <Link
                    to={`/complaints/${complaint.id}`}
                    onClick={(event) => event.stopPropagation()}
                    className="font-mono text-xs font-semibold text-brand hover:text-brand-hover hover:underline"
                  >
                    {complaint.ticket_code}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-ink">{complaint.item_name}</p>
                  {complaint.user ? (
                    <p className="mt-0.5 text-xs text-body">{complaint.user.name}</p>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-ink">{complaint.room?.name ?? '-'}</p>
                  {complaint.room?.location_detail ? (
                    <p className="mt-0.5 text-xs text-body">
                      {complaint.room.location_detail}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={complaint.status} label={complaint.status_label} />
                </td>
                <td className="px-4 py-3">
                  <UrgencyBadge
                    urgency={complaint.urgency}
                    label={complaint.urgency_label}
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-xs text-body">
                  {formatDate(complaint.created_at)}
                </td>
                {renderActions ? (
                  <td
                    className="px-4 py-3"
                    onClick={(event) => event.stopPropagation()}
                    onKeyDown={(event) => event.stopPropagation()}
                  >
                    {renderActions(complaint)}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
