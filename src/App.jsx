/* eslint-disable react/prop-types */
import { useState } from 'react'
import './App.css'

//extra 1 row per monthly payment 
function AmortizationTable({ schedule }) {
  return (
    <section className="schedule">
      <h2 id="schedule-title">Amortization Schedule</h2>
      <div className="table-wrapper" role="region" aria-labelledby="schedule-title" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Payment</th>
              <th scope="col">Principal</th>
              <th scope="col">Interest</th>
              <th scope="col">Balance</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((row) => (
              <tr key={row.month}>
                <td>{row.month}</td>
                <td>${row.payment.toFixed(2)}</td>
                <td>${row.principal.toFixed(2)}</td>
                <td>${row.interest.toFixed(2)}</td>
                <td>${row.balance.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function App() {
  const [balance, setBalance] = useState('')
  const [rate, setRate] = useState('')
  const [term, setTerm] = useState('30')
  const [output, setOutput] = useState('')
  const [schedule, setSchedule] = useState([])

  const calculate = (balance, rate, term) => {
    //string
    const principal = Number(balance)
    const annualRate = Number(rate)

    if (balance === '' || rate === '' || principal <= 0 || annualRate < 0) {
      setOutput('Please enter a valid loan balance and interest rate.')
      setSchedule([])
      return
    }

    const monthlyInterestRate = annualRate / 100 / 12
    const numberOfPayments = Number(term) * 12

    // interest formula 
    const growth = (1 + monthlyInterestRate) ** numberOfPayments
    const monthlyPayment =
      monthlyInterestRate === 0
        ? principal / numberOfPayments
        : (principal * (monthlyInterestRate * growth)) / (growth - 1)

    setOutput(`$${monthlyPayment.toFixed(2)} is your payment`)
    setSchedule(buildSchedule(principal, monthlyInterestRate, numberOfPayments, monthlyPayment))
  }
  const buildSchedule = (principal, monthlyInterestRate, numberOfPayments, monthlyPayment) => {
    const rows = []
    let remaining = principal

    for (let month = 1; month <= numberOfPayments; month++) {
      const interest = remaining * monthlyInterestRate
      const principalPaid = monthlyPayment - interest

      remaining = Math.abs(remaining - principalPaid)
      rows.push({
        month,
        payment: monthlyPayment,
        principal: principalPaid,
        interest,
        balance: remaining,
      })
    }
    return rows
  }
  return (
    <>

      <main className="calculator">
        <h1>Mortgage Calculator</h1>

        <div className="field">
          <label htmlFor="balance">Loan Balance</label>
          <input
            id="balance"
            data-testid="balance"
            type="number"
            min="0"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="rate">Interest Rate (%)</label>
          <input
            id="rate"
            data-testid="rate"
            type="number"
            min="0"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="term">Loan Term (years)</label>
          <select
            id="term"
            data-testid="term"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          >
            <option value="15">15</option>
            <option value="30">30</option>
          </select>
        </div>

        <button data-testid="submit" type="button" onClick={() => calculate(balance, rate, term)}>
          Calculate
        </button>

        <div id="output" data-testid="output" role="status">
          {output}
        </div>

        {schedule.length > 0 && <AmortizationTable schedule={schedule} />}
      </main>
    </>
  )
}

export default App
