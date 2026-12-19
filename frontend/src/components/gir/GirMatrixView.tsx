import React from 'react';
import { PILOT_JURISDICTIONS } from '../../data/demoJurisdictions';

export const GirMatrixView: React.FC = () => {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-white">
          Pillar Two / GloBE / GIR — Limited Information Matrix
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          High-level jurisdiction indicators only (not a GloBE calculation engine). Local filing,
          local notification, exchange relationships, and domestic relief are tracked separately.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 pr-4 font-medium">Jurisdiction</th>
              <th className="py-2 pr-4 font-medium">GIR Rules Enacted</th>
              <th className="py-2 pr-4 font-medium">Local GIR Filing</th>
              <th className="py-2 pr-4 font-medium">Local Notification</th>
              <th className="py-2 pr-4 font-medium">Domestic Relief</th>
              <th className="py-2 font-medium">Evidence Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {PILOT_JURISDICTIONS.map((j) => (
              <tr key={j.id} className="hover:bg-slate-800/30">
                <td className="py-2.5 pr-4 font-medium text-slate-200">{j.name}</td>
                <td className="py-2.5 pr-4 text-slate-400">UNCONFIRMED</td>
                <td className="py-2.5 pr-4 text-slate-400">UNKNOWN</td>
                <td className="py-2.5 pr-4 text-slate-400">UNKNOWN</td>
                <td className="py-2.5 pr-4 text-slate-400">UNKNOWN</td>
                <td className="py-2.5">
                  <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
                    NOT_RESEARCHED
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
