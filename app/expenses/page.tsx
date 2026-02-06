'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Search, Filter, Plus, Edit2, Trash2, Menu, X, Bell, BarChart3, CreditCard, TrendingUp, Settings, Calendar, ChevronDown } from 'lucide-react'
import Link from 'next/link'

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
  category: 'Food' | 'Transport' | 'Entertainment' | 'Utilities' | 'Shopping' | 'Healthcare' | 'Other'
  notes?: string
  anomalyDetected: boolean
  anomalyReason?: string
  confidenceScore: number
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
            <Link href="/expenses" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#0d9488] text-white">
              <CreditCard className="w-5 h-5" />
              <span>Expenses</span>
            </Link>
            <Link href="/reports" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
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

export default function ExpensesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'merchant'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  useEffect(() => {
    loadExpenses()
  }, [])

  const loadExpenses = async () => {
    // Mock data - replace with actual API call
    const mockExpenses: Expense[] = [
      {
        id: '1',
        merchant: 'Whole Foods',
        amount: 125.50,
        date: '2026-02-05',
        category: 'Food',
        notes: 'Weekly groceries',
        anomalyDetected: false,
        confidenceScore: 0.95,
        createdAt: '2026-02-05T10:30:00Z',
      },
      {
        id: '2',
        merchant: 'Uber',
        amount: 25.00,
        date: '2026-02-04',
        category: 'Transport',
        anomalyDetected: false,
        confidenceScore: 0.98,
        createdAt: '2026-02-04T18:15:00Z',
      },
      {
        id: '3',
        merchant: 'Netflix',
        amount: 15.99,
        date: '2026-02-01',
        category: 'Entertainment',
        anomalyDetected: false,
        confidenceScore: 0.99,
        createdAt: '2026-02-01T00:00:00Z',
      },
      {
        id: '4',
        merchant: 'Amazon',
        amount: 89.99,
        date: '2026-01-30',
        category: 'Shopping',
        notes: 'Office supplies',
        anomalyDetected: false,
        confidenceScore: 0.92,
        createdAt: '2026-01-30T14:20:00Z',
      },
      {
        id: '5',
        merchant: 'Starbucks',
        amount: 6.50,
        date: '2026-01-28',
        category: 'Food',
        anomalyDetected: false,
        confidenceScore: 0.97,
        createdAt: '2026-01-28T08:15:00Z',
      },
    ]
    setExpenses(mockExpenses)
  }

  const filteredExpenses = expenses
    .filter(exp => {
      const matchesSearch = exp.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           exp.notes?.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(exp.category)
      return matchesSearch && matchesCategory
    })
    .sort((a, b) => {
      let comparison = 0
      if (sortBy === 'date') {
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime()
      } else if (sortBy === 'amount') {
        comparison = a.amount - b.amount
      } else {
        comparison = a.merchant.localeCompare(b.merchant)
      }
      return sortOrder === 'asc' ? comparison : -comparison
    })

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    )
  }

  const handleDelete = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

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
                <h1 className="text-2xl font-bold text-[#1a1f36]">Expenses</h1>
                <p className="text-sm text-gray-500">View and manage all your transactions</p>
              </div>
            </div>
            <Link href="/">
              <Button className="bg-[#0d9488] hover:bg-[#0d9488]/90">
                <Plus className="w-4 h-4 mr-2" />
                Add Expense
              </Button>
            </Link>
          </div>
        </header>

        <main className="p-6 space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <Input
                      placeholder="Search by merchant or notes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                    className="flex items-center gap-2"
                  >
                    <Filter className="w-4 h-4" />
                    Filters
                    <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
                  </Button>
                </div>

                {showFilters && (
                  <div className="space-y-3 pt-4 border-t">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Categories</label>
                      <div className="flex flex-wrap gap-2">
                        {['Food', 'Transport', 'Entertainment', 'Utilities', 'Shopping', 'Healthcare', 'Other'].map(cat => (
                          <button
                            key={cat}
                            onClick={() => toggleCategory(cat)}
                            className={`px-3 py-1 rounded-full text-sm transition-colors ${
                              selectedCategories.includes(cat)
                                ? 'text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                            style={{
                              backgroundColor: selectedCategories.includes(cat) ? categoryColors[cat] : undefined
                            }}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="flex-1">
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Sort By</label>
                        <select
                          value={sortBy}
                          onChange={(e) => setSortBy(e.target.value as any)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                        >
                          <option value="date">Date</option>
                          <option value="amount">Amount</option>
                          <option value="merchant">Merchant</option>
                        </select>
                      </div>
                      <div className="flex-1">
                        <label className="text-sm font-medium text-gray-700 mb-2 block">Order</label>
                        <select
                          value={sortOrder}
                          onChange={(e) => setSortOrder(e.target.value as any)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
                        >
                          <option value="desc">Descending</option>
                          <option value="asc">Ascending</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Expenses Table */}
          <Card>
            <CardHeader>
              <CardTitle>All Expenses ({filteredExpenses.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {filteredExpenses.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses found</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    {searchQuery || selectedCategories.length > 0
                      ? 'Try adjusting your filters'
                      : 'Start tracking by adding your first expense'}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Merchant</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpenses.map((expense) => (
                        <TableRow key={expense.id}>
                          <TableCell className="font-medium">
                            {new Date(expense.date).toLocaleDateString()}
                          </TableCell>
                          <TableCell>{expense.merchant}</TableCell>
                          <TableCell>
                            <Badge
                              style={{ backgroundColor: categoryColors[expense.category], color: 'white' }}
                              className="text-xs"
                            >
                              {expense.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold">
                            ${expense.amount.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {expense.notes || '-'}
                          </TableCell>
                          <TableCell>
                            {expense.anomalyDetected ? (
                              <Badge variant="outline" className="border-amber-500 text-amber-700">
                                Anomaly
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="border-green-500 text-green-700">
                                Normal
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <button className="text-blue-600 hover:text-blue-800 transition-colors">
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(expense.id)}
                                className="text-red-600 hover:text-red-800 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}
