export default function PayrollTable({ payroll }) {
  if (!payroll) return null;
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Payroll Batch</h2>
        <span className="text-xs text-gray-600">{payroll.generatedBy}</span>
      </div>
      <div className="rounded-lg border border-gray-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-900 text-gray-500 text-xs uppercase">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Dept</th>
              <th className="px-4 py-2 text-left">Wallet</th>
              <th className="px-4 py-2 text-right">Amount</th>
              <th className="px-4 py-2 text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {payroll.employees.map((emp) => {
              const bad = emp.amount > 2000;
              return (
                <tr key={emp.id} className={bad ? "bg-red-950/20" : "bg-gray-900/30"}>
                  <td className="px-4 py-2 text-white font-medium">{emp.name}</td>
                  <td className="px-4 py-2 text-gray-400 text-xs">{emp.department || "—"}</td>
                  <td className="px-4 py-2 font-mono text-gray-500 text-xs truncate max-w-[140px]">{emp.wallet}</td>
                  <td className={`px-4 py-2 text-right font-semibold ${bad ? "text-red-400" : "text-emerald-400"}`}>
                    ${emp.amount.toLocaleString()}
                  </td>
                  <td className="px-4 py-2 text-center">
                    {bad
                      ? <span className="text-xs bg-red-900/50 text-red-300 px-2 py-0.5 rounded-full">⚠ Over limit</span>
                      : <span className="text-xs bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded-full">✓ Valid</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot className="bg-gray-900 border-t border-gray-700">
            <tr>
              <td colSpan={3} className="px-4 py-2 text-gray-500 text-xs">Total</td>
              <td className="px-4 py-2 text-right font-bold text-white">
                ${payroll.employees.reduce((s, e) => s + e.amount, 0).toLocaleString()}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
