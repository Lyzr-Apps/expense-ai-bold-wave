'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { callAIAgent } from '@/lib/aiAgent'
import { Menu, X, Bell, BarChart3, CreditCard, TrendingUp, Settings, Download, Loader2, Calendar, DollarSign, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

const AGENT_ID = '6985c2f185ec6e96582ac311'

// Category Colors
const categoryColors: Record<string, string> = {
  Food: '#10b981',
  Transport: '#3b82f6',
  Entertainment: '#a855f7',
  Utilities: '#f97316',
  Shopping: '#ec4899',
  Healthcare: '#ef4444',
  Other: '#6b7280',
}

interface Expense {
  id: string
  merchant: string
  amount: number
  date: string
  category: string
  anomalyDetected: boolean
  createdAt: string
}

// Component: Sidebar Navigation
function Sidebar({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside className={`fixed top-0 left-0 h-full w-64 bg-[#1a1f36] text-white z-50 transform transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-xl font-bold">SmartExpense Pro</h1>
            <button onClick={onClose} className="lg:hidden text-white">
              <X className="w-6 h-6" />
            </button>
          </div>
          <nav className="space-y-2">
            <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
              <BarChart3 className="w-5 h-5" />
              <span>Dashboard</span>
            </Link>
            <Link href="/expenses" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
              <CreditCard className="w-5 h-5" />
              <span>Expenses</span>
            </Link>
            <Link href="/reports" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#0d9488] text-white">
              <TrendingUp className="w-5 h-5" />
              <span>Reports</span>
            </Link>
            <Link href="/settings" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
              <Settings className="w-5 h-5" />
              <span>Settings</span>
            </Link>
          </nav>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#0d9488] flex items-center justify-center">
              <span className="text-sm font-bold">U</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium">User Account</p>
              <p className="text-xs text-gray-400">user@example.com</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

export default function ReportsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [dateRange, setDateRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month')
  const [aiInsights, setAiInsights] = useState<string>('')
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [categoryBreakdown, setCategoryBreakdown] = useState<Record<string, number>>({})
  const [totalSpent, setTotalSpent] = useState(0)

  useEffect(() => {
    loadExpenses()
  }, [])

  useEffect(() => {
    calculateStats()
  }, [expenses])

  const loadExpenses = async () => {
    // Mock data - replace with actual API call
    const mockExpenses: Expense[] = [
      {
        id: '1',
        merchant: 'Whole Foods',
        amount: 125.50,
        date: '2026-02-05',
        category: 'Food',
        anomalyDetected: false,
        createdAt: '2026-02-05T10:30:00Z',
      },
      {
        id: '2',
        merchant: 'Uber',
        amount: 25.00,
        date: '2026-02-04',
        category: 'Transport',
        anomalyDetected: false,
        createdAt: '2026-02-04T18:15:00Z',
      },
      {
        id: '3',
        merchant: 'Netflix',
        amount: 15.99,
        date: '2026-02-01',
        category: 'Entertainment',
        anomalyDetected: false,
        createdAt: '2026-02-01T00:00:00Z',
      },
      {
        id: '4',
        merchant: 'Starbucks',
        amount: 45.50,
        date: '2026-01-30',
        category: 'Food',
        anomalyDetected: false,
        createdAt: '2026-01-30T08:15:00Z',
      },
      {
        id: '5',
        merchant: 'Shell Gas',
        amount: 60.00,
        date: '2026-01-28',
        category: 'Transport',
        anomalyDetected: false,
        createdAt: '2026-01-28T16:20:00Z',
      },
    ]
    setExpenses(mockExpenses)
  }

  const calculateStats = () => {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const breakdown: Record<string, number> = {}

    expenses.forEach(exp => {
      breakdown[exp.category] = (breakdown[exp.category] || 0) + exp.amount
    })

    setTotalSpent(total)
    setCategoryBreakdown(breakdown)
  }

  const generateAIInsights = async () => {
    setLoadingInsights(true)

    try {
      const expensesSummary = expenses.map(e =>
        `${e.merchant}: $${e.amount} (${e.category}) on ${e.date}`
      ).join(', ')

      const message = `Analyze these expenses and provide insights: ${expensesSummary}. Focus on spending patterns, top categories, and recommendations.`

      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result.response.status === 'success') {
        const insights = result.response.result.analysis || result.response.result.insights || 'Analysis complete.'
        setAiInsights(insights)
      } else {
        setAiInsights('Unable to generate insights at this time.')
      }
    } catch (error) {
      setAiInsights('Error generating insights. Please try again.')
    } finally {
      setLoadingInsights(false)
    }
  }

  const categoryData = Object.entries(categoryBreakdown).sort((a, b) => b[1] - a[1])
  const maxCategoryAmount = categoryData.length > 0 ? categoryData[0][1] : 1

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:ml-64 min-h-screen">
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-[#1a1f36]">Reports & Analytics</h1>
                <p className="text-sm text-gray-500">Insights and trends from your spending data</p>
              </div>
            </div>
            <Button variant="outline" className="flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export Report
            </Button>
          </div>
        </header>

        <main className="p-6 space-y-6">
          {/* Date Range Selector */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <Calendar className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Time Period:</span>
                <div className="flex gap-2">
                  {(['week', 'month', 'quarter', 'year'] as const).map(range => (
                    <button
                      key={range}
                      onClick={() => setDateRange(range)}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        dateRange === range
                          ? 'bg-[#0d9488] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Spent</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-8 h-8 text-[#0d9488]" />
                  <span className="text-3xl font-bold">${totalSpent.toFixed(2)}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">This {dateRange}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-8 h-8 text-blue-600" />
                  <span className="text-3xl font-bold">{expenses.length}</span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Total count</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Average per Transaction</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                  <span className="text-3xl font-bold">
                    ${expenses.length > 0 ? (totalSpent / expenses.length).toFixed(2) : '0.00'}
                  </span>
                </div>
                <p className="text-sm text-gray-500 mt-2">Mean expense</p>
              </CardContent>
            </Card>
          </div>

          {/* Category Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Category Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {categoryData.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No data available</p>
                ) : (
                  categoryData.map(([category, amount]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: categoryColors[category] || categoryColors.Other }}
                          />
                          <span className="text-sm font-medium">{category}</span>
                        </div>
                        <span className="text-sm font-bold">${amount.toFixed(2)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${(amount / maxCategoryAmount) * 100}%`,
                            backgroundColor: categoryColors[category] || categoryColors.Other
                          }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">
                        {((amount / totalSpent) * 100).toFixed(1)}% of total spending
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {categoryData.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No data available</p>
                ) : (
                  <div className="space-y-3">
                    {categoryData.map(([category, amount]) => (
                      <div key={category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold"
                            style={{ backgroundColor: categoryColors[category] || categoryColors.Other }}
                          >
                            {category.charAt(0)}
                          </div>
                          <div>
                            <p className="font-medium">{category}</p>
                            <p className="text-xs text-gray-500">
                              {expenses.filter(e => e.category === category).length} transactions
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-lg">${amount.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* AI Insights */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>AI-Powered Insights</CardTitle>
              <Button
                onClick={generateAIInsights}
                disabled={loadingInsights || expenses.length === 0}
                className="bg-[#0d9488] hover:bg-[#0d9488]/90"
              >
                {loadingInsights ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  'Generate Insights'
                )}
              </Button>
            </CardHeader>
            <CardContent>
              {aiInsights ? (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">{aiInsights}</p>
                </div>
              ) : (
                <div className="text-center py-12">
                  <BarChart3 className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No insights yet</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    Click the button above to get AI-powered analysis of your spending patterns
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Spending Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {expenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: categoryColors[expense.category] || categoryColors.Other }}
                      />
                      <div>
                        <p className="font-medium">{expense.merchant}</p>
                        <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${expense.amount.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">{expense.category}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
