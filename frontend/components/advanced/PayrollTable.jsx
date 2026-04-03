"use client";
import { motion, AnimatePresence } from "framer-motion";

export default function PayrollTable({ payroll }) {
  if (!payroll) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-8"
    >
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Payroll Batch</h2>
        <span className="text-xs text-gray-600 font-mono">{new Date(payroll.timestamp).toLocaleString()}</span>
      </div>

      <div className="rounded-2xl border border-gray-800 overflow-hidden backdrop-blur-sm">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-900/80 text-gray-500 text-xs uppercase">
              <th className="px-5 py-3 text-left">Employee</th>
              <th className="px-5 py-3 text-left">Department</th>
              <th className="px-5 py-3 text-left">Wallet</th>
              <th className="px-5 py-3 text-right">Amount</th>
              <th className="px-5 py-3 text-center">Policy</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {payroll.employees.map((emp, i) => {
                const bad = emp.amount > 2000;
                return (
                  <motion.tr
                    key={emp.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className={`border-t border-gray-800/60 ${bad ? "bg-red-950/20" : "bg-gray-900/20"} hover:bg-gray-800/40 transition-colors`}
                  >
                    <td className="px-5 py-3 font-medium text-white">{emp.name}</td>
                    <td className="px-5 py-3 text-gray-400 text-xs">{emp.department || "—"}</td>
                    <td className="px-5 py-3 font-mono text-gray-500 text-xs">
                      {emp.wallet.slice(0, 10)}…{emp.wallet.slice(-6)}
                    </td>
                    <td className={`px-5 py-3 text-right font-bold tabular-nums ${bad ? "text-red-400" : "text-emerald-400"}`}>
                      ${emp.amount.toLocaleString()}
                    </td>
                    <td className="px-5 py-3 text-center">
                      {bad ? (
                        <span className="inline-flex items-center gap-1 text-xs bg-red-900/50 text-red-300 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                          Over limit
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded-full">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Valid
                        </span>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
          </tbody>
          <tfoot>
            <tr className="bg-gray-900/60 border-t border-gray-700">
              <td colSpan={3} className="px-5 py-2.5 text-gray-500 text-xs">Batch Total</td>
              <td className="px-5 py-2.5 text-right font-bold text-white tabular-nums">
                ${payroll.employees.reduce((s, e) => s + e.amount, 0).toLocaleString()}
              </td>
              <td />
            </tr>
          </tfoot>
        </table>
      </div>
    </motion.div>
  );
}
