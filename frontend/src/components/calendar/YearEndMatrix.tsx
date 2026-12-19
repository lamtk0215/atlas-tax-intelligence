import React from 'react';

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const YearEndMatrix: React.FC<{ jurisdictionName: string }> = ({ jurisdictionName }) => {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-5 space-y-4">
      <div>
        <h3 className="text-base font-semibold text-white">
          12-Month Year-End Matrix — {jurisdictionName}
        </h3>
        <p className="text-xs text-slate-400 mt-0.5">
          Rule-driven statutory filing & payment deadlines by financial year-end month.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="py-2 pr-4 font-medium">FYE Month</th>
              <th className="py-2 pr-4 font-medium">Tax Return Deadline</th>
              <th className="py-2 pr-4 font-medium">Tax Payment Deadline</th>
              <th className="py-2 font-medium">Evidence Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {MONTHS.map((m) => (
              <tr key={m} className="hover:bg-slate-800/30">
                <td className="py-2 pr-4 font-medium text-slate-200">{m}</td>
                <td className="py-2 pr-4 text-slate-500 italic">CANNOT CALCULATE — NOT RESEARCHED</td>
                <td className="py-2 pr-4 text-slate-500 italic">CANNOT CALCULATE — NOT RESEARCHED</td>
                <td className="py-2">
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
