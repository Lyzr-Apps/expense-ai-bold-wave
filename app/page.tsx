'use client'

import { useState, useEffect } from 'react'
import { callAIAgent, uploadFiles } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Loader2, Plus, AlertTriangle, TrendingUp, DollarSign, CreditCard, Camera, Edit2, Trash2, Filter, Search, Calendar as CalendarIcon, BarChart3, Settings, Bell, Menu, X, Upload, FileText, CheckCircle } from 'lucide-react'
import Link from 'next/link'

// Agent Configuration
const AGENT_ID = '6985c2f185ec6e96582ac311'

// TypeScript Interfaces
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

interface ExpenseStats {
  totalSpent: number
  transactionCount: number
  categoryBreakdown: Record<string, number>
  anomalyCount: number
}

interface Notification {
  id: string
  type: 'success' | 'error' | 'warning' | 'info'
  message: string
  timestamp: number
}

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

// Component: Notification System
function NotificationContainer({ notifications, onDismiss }: { notifications: Notification[], onDismiss: (id: string) => void }) {
  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-md">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`p-4 rounded-lg shadow-lg border-l-4 bg-white animate-in slide-in-from-right ${
            notif.type === 'success' ? 'border-green-500' :
            notif.type === 'error' ? 'border-red-500' :
            notif.type === 'warning' ? 'border-amber-500' :
            'border-blue-500'
          }`}
        >
          <div className="flex justify-between items-start">
            <p className="text-sm">{notif.message}</p>
            <button onClick={() => onDismiss(notif.id)} className="ml-2 text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

// Component: Sidebar Navigation
function Sidebar({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={onClose} />
      )}

      {/* Sidebar */}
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
            <Link href="/" className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[#0d9488] text-white">
              <BarChart3 className="w-5 h-5" />
              <span>Dashboard</span>
            </Link>
            <Link href="/expenses" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors">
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

// Component: Expense Card
function ExpenseCard({ expense, onEdit, onDelete }: { expense: Expense, onEdit: (expense: Expense) => void, onDelete: (id: string) => void }) {
  const categoryColor = categoryColors[expense.category] || categoryColors.Other

  return (
    <div className="bg-white rounded-lg border-l-4 shadow-sm hover:shadow-md transition-shadow" style={{ borderLeftColor: categoryColor }}>
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1">
            <h3 className="font-bold text-lg">{expense.merchant}</h3>
            <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString()}</p>
          </div>
          <span className="text-lg font-semibold">${expense.amount.toFixed(2)}</span>
        </div>

        <div className="flex items-center justify-between mt-3">
          <Badge style={{ backgroundColor: categoryColor, color: 'white' }} className="text-xs">
            {expense.category}
          </Badge>

          <div className="flex gap-2">
            <button onClick={() => onEdit(expense)} className="text-gray-500 hover:text-blue-600 transition-colors">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(expense.id)} className="text-gray-500 hover:text-red-600 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {expense.notes && (
          <p className="text-sm text-gray-600 mt-2">{expense.notes}</p>
        )}
      </div>
    </div>
  )
}

// Component: Add Expense Modal
function AddExpenseModal({ isOpen, onClose, onExpenseAdded }: { isOpen: boolean, onClose: () => void, onExpenseAdded: (expense: Expense) => void }) {
  const [activeTab, setActiveTab] = useState<'scan' | 'manual'>('scan')
  const [isProcessing, setIsProcessing] = useState(false)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [ocrResult, setOcrResult] = useState<any>(null)
  const [showNotification, setShowNotification] = useState<Notification | null>(null)

  const [formData, setFormData] = useState({
    merchant: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Other' as Expense['category'],
    notes: '',
  })

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      setShowNotification({
        id: Date.now().toString(),
        type: 'error',
        message: 'File size must be less than 10MB',
        timestamp: Date.now()
      })
      return
    }

    setUploadedFile(file)
  }

  const processReceipt = async () => {
    if (!uploadedFile) return

    setIsProcessing(true)

    try {
      // Upload file first
      const uploadResult = await uploadFiles(uploadedFile)

      if (!uploadResult.success) {
        throw new Error(uploadResult.error || 'Upload failed')
      }

      // Call agent to process receipt
      const message = `Process this receipt and extract expense information`
      const result = await callAIAgent(message, AGENT_ID, { assets: uploadResult.asset_ids })

      if (result.success && result.response.status === 'success') {
        const data = result.response.result
        setOcrResult(data)

        // Pre-fill form with OCR data
        setFormData({
          merchant: data.merchant || '',
          amount: data.amount?.toString() || '',
          date: data.date || new Date().toISOString().split('T')[0],
          category: data.category || 'Other',
          notes: '',
        })

        setShowNotification({
          id: Date.now().toString(),
          type: 'success',
          message: 'Receipt processed successfully!',
          timestamp: Date.now()
        })
      } else {
        throw new Error(result.error || 'Processing failed')
      }
    } catch (error) {
      setShowNotification({
        id: Date.now().toString(),
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to process receipt',
        timestamp: Date.now()
      })
    } finally {
      setIsProcessing(false)
    }
  }

  const saveExpense = async () => {
    if (!formData.merchant || !formData.amount) {
      setShowNotification({
        id: Date.now().toString(),
        type: 'error',
        message: 'Please fill in merchant and amount',
        timestamp: Date.now()
      })
      return
    }

    setIsProcessing(true)

    try {
      // Analyze expense with agent
      const message = `Analyze this expense: ${formData.merchant}, $${formData.amount}, ${formData.category}, ${formData.date}`
      const result = await callAIAgent(message, AGENT_ID)

      let expenseData = {
        merchant: formData.merchant,
        amount: parseFloat(formData.amount),
        date: formData.date,
        category: formData.category,
        notes: formData.notes,
        anomalyDetected: false,
        anomalyReason: null,
        confidenceScore: 1.0,
      }

      if (result.success && result.response.status === 'success') {
        const agentData = result.response.result
        expenseData = {
          ...expenseData,
          anomalyDetected: agentData.anomaly_detected || false,
          anomalyReason: agentData.anomaly_reason || null,
          confidenceScore: parseFloat(agentData.confidence_score) || 1.0,
        }
      }

      // Save to backend (simulated)
      const newExpense: Expense = {
        id: Date.now().toString(),
        ...expenseData,
        createdAt: new Date().toISOString(),
      }

      onExpenseAdded(newExpense)

      setShowNotification({
        id: Date.now().toString(),
        type: 'success',
        message: 'Expense saved successfully!',
        timestamp: Date.now()
      })

      // Reset form
      setFormData({
        merchant: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        category: 'Other',
        notes: '',
      })
      setUploadedFile(null)
      setOcrResult(null)

      setTimeout(() => {
        onClose()
      }, 1000)
    } catch (error) {
      setShowNotification({
        id: Date.now().toString(),
        type: 'error',
        message: error instanceof Error ? error.message : 'Failed to save expense',
        timestamp: Date.now()
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Expense</DialogTitle>
        </DialogHeader>

        {showNotification && (
          <Alert className={`border-l-4 ${
            showNotification.type === 'success' ? 'border-green-500 bg-green-50' :
            showNotification.type === 'error' ? 'border-red-500 bg-red-50' :
            'border-amber-500 bg-amber-50'
          }`}>
            <AlertDescription>{showNotification.message}</AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'scan' | 'manual')}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="scan">Scan Receipt</TabsTrigger>
            <TabsTrigger value="manual">Manual Entry</TabsTrigger>
          </TabsList>

          <TabsContent value="scan" className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#0d9488] transition-colors">
              <Camera className="mx-auto text-4xl text-gray-400 mb-4 w-12 h-12" />
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileUpload}
                className="hidden"
                id="receipt-upload"
                disabled={isProcessing}
              />
              <label htmlFor="receipt-upload" className="cursor-pointer">
                <p className="text-sm text-gray-600 mb-1">Drag & drop or click to upload</p>
                <p className="text-xs text-gray-400">JPG, PNG, PDF (max 10MB)</p>
              </label>

              {uploadedFile && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-green-600">
                  <FileText className="w-4 h-4" />
                  <span>{uploadedFile.name}</span>
                </div>
              )}
            </div>

            {uploadedFile && !ocrResult && (
              <Button onClick={processReceipt} disabled={isProcessing} className="w-full bg-[#0d9488] hover:bg-[#0d9488]/90">
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Process Receipt'
                )}
              </Button>
            )}

            {ocrResult && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-green-900">Receipt Processed</span>
                </div>
                <p className="text-sm text-green-700">Review and edit the extracted information below</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="manual" className="space-y-4">
            <p className="text-sm text-gray-600">Enter expense details manually</p>
          </TabsContent>
        </Tabs>

        {/* Expense Form (shown for both tabs after OCR or manual) */}
        <div className="space-y-4 mt-4">
          <div>
            <Label htmlFor="merchant">Merchant *</Label>
            <Input
              id="merchant"
              value={formData.merchant}
              onChange={(e) => setFormData(prev => ({ ...prev, merchant: e.target.value }))}
              placeholder="Enter merchant name"
              disabled={isProcessing}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Amount *</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="0.00"
                disabled={isProcessing}
              />
            </div>

            <div>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                disabled={isProcessing}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as Expense['category'] }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0d9488]"
              disabled={isProcessing}
            >
              <option value="Food">Food</option>
              <option value="Transport">Transport</option>
              <option value="Entertainment">Entertainment</option>
              <option value="Utilities">Utilities</option>
              <option value="Shopping">Shopping</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Input
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Add any additional notes"
              disabled={isProcessing}
            />
          </div>

          {ocrResult?.anomaly_detected && (
            <Alert className="border-l-4 border-amber-500 bg-amber-50">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-900">
                <strong>Anomaly Detected:</strong> {ocrResult.anomaly_reason || 'This expense appears unusual'}
              </AlertDescription>
            </Alert>
          )}

          <div className="flex gap-2 pt-4">
            <Button onClick={saveExpense} disabled={isProcessing} className="flex-1 bg-[#0d9488] hover:bg-[#0d9488]/90">
              {isProcessing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Expense'
              )}
            </Button>
            <Button onClick={onClose} variant="outline" disabled={isProcessing}>
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Main Dashboard Component
export default function Home() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [stats, setStats] = useState<ExpenseStats>({
    totalSpent: 0,
    transactionCount: 0,
    categoryBreakdown: {},
    anomalyCount: 0,
  })
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Load expenses on mount
  useEffect(() => {
    loadExpenses()
  }, [])

  // Calculate stats whenever expenses change
  useEffect(() => {
    calculateStats()
  }, [expenses])

  const loadExpenses = async () => {
    setIsLoading(true)
    // Simulated data load - replace with actual API call
    setTimeout(() => {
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
      ]
      setExpenses(mockExpenses)
      setIsLoading(false)
    }, 500)
  }

  const calculateStats = () => {
    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const categoryBreakdown: Record<string, number> = {}
    let anomalyCount = 0

    expenses.forEach(exp => {
      categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount
      if (exp.anomalyDetected) anomalyCount++
    })

    setStats({
      totalSpent,
      transactionCount: expenses.length,
      categoryBreakdown,
      anomalyCount,
    })
  }

  const addNotification = (notification: Omit<Notification, 'id' | 'timestamp'>) => {
    const newNotif: Notification = {
      ...notification,
      id: Date.now().toString(),
      timestamp: Date.now(),
    }
    setNotifications(prev => [...prev, newNotif])
    setTimeout(() => {
      dismissNotification(newNotif.id)
    }, 5000)
  }

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const handleExpenseAdded = (expense: Expense) => {
    setExpenses(prev => [expense, ...prev])
    addNotification({
      type: 'success',
      message: `Expense "${expense.merchant}" added successfully!`,
    })
  }

  const handleEditExpense = (expense: Expense) => {
    // TODO: Implement edit functionality
    addNotification({
      type: 'info',
      message: 'Edit functionality coming soon',
    })
  }

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id))
    addNotification({
      type: 'success',
      message: 'Expense deleted successfully',
    })
  }

  const anomalies = expenses.filter(e => e.anomalyDetected)

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <NotificationContainer notifications={notifications} onDismiss={dismissNotification} />

      {/* Main Content */}
      <div className="lg:ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="lg:hidden">
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-[#1a1f36]">Dashboard</h1>
                <p className="text-sm text-gray-500">Welcome back! Here&apos;s your expense overview.</p>
              </div>
            </div>
            <button className="relative p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Bell className="w-6 h-6 text-gray-600" />
              {anomalies.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="p-6 space-y-6">
          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Total Spent</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-8 h-8 text-[#0d9488]" />
                  {isLoading ? (
                    <Skeleton className="h-8 w-24" />
                  ) : (
                    <span className="text-3xl font-bold">${stats.totalSpent.toFixed(2)}</span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-8 h-8 text-blue-600" />
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <span className="text-3xl font-bold">{stats.transactionCount}</span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Top Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-8 h-8 text-purple-600" />
                  {isLoading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : (
                    <span className="text-xl font-bold">
                      {Object.keys(stats.categoryBreakdown).length > 0
                        ? Object.entries(stats.categoryBreakdown).sort((a, b) => b[1] - a[1])[0][0]
                        : 'N/A'}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">Anomalies</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-8 h-8 text-amber-600" />
                  {isLoading ? (
                    <Skeleton className="h-8 w-12" />
                  ) : (
                    <span className="text-3xl font-bold">{stats.anomalyCount}</span>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Alerts Panel */}
          {anomalies.length > 0 && (
            <Card className="border-l-4 border-amber-500">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-900">
                  <AlertTriangle className="w-5 h-5" />
                  Anomaly Alerts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {anomalies.slice(0, 3).map((expense) => (
                  <div key={expense.id} className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-amber-900">{expense.merchant}</p>
                        <p className="text-sm text-amber-700">{expense.anomalyReason}</p>
                        <p className="text-xs text-amber-600 mt-1">{new Date(expense.date).toLocaleDateString()}</p>
                      </div>
                      <span className="font-bold text-amber-900">${expense.amount.toFixed(2)}</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recent Expenses */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Expenses</CardTitle>
              <Link href="/expenses">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-24 w-full" />
                  ))}
                </div>
              ) : expenses.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No expenses yet</h3>
                  <p className="text-sm text-gray-500 mb-4">Start tracking your expenses by adding your first transaction</p>
                  <Button onClick={() => setIsAddExpenseOpen(true)} className="bg-[#0d9488] hover:bg-[#0d9488]/90">
                    <Plus className="w-4 h-4 mr-2" />
                    Add First Expense
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {expenses.slice(0, 6).map((expense) => (
                    <ExpenseCard
                      key={expense.id}
                      expense={expense}
                      onEdit={handleEditExpense}
                      onDelete={handleDeleteExpense}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button onClick={() => setIsAddExpenseOpen(true)} className="h-20 bg-[#0d9488] hover:bg-[#0d9488]/90 text-lg">
              <Plus className="w-6 h-6 mr-2" />
              Add Expense
            </Button>
            <Link href="/expenses" className="h-20">
              <Button variant="outline" className="w-full h-full text-lg">
                <CreditCard className="w-6 h-6 mr-2" />
                View All Expenses
              </Button>
            </Link>
            <Link href="/reports" className="h-20">
              <Button variant="outline" className="w-full h-full text-lg">
                <BarChart3 className="w-6 h-6 mr-2" />
                Analyze Spending
              </Button>
            </Link>
          </div>
        </main>
      </div>

      {/* Floating Action Button (Mobile) */}
      <button
        onClick={() => setIsAddExpenseOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#0d9488] text-white rounded-full shadow-lg hover:bg-[#0d9488]/90 transition-colors flex items-center justify-center lg:hidden z-30"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Add Expense Modal */}
      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onExpenseAdded={handleExpenseAdded}
      />
    </div>
  )
}
