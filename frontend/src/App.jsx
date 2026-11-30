import { useEffect, useMemo, useState } from 'react'
import {
  LayoutDashboard, Wallet, ClipboardCheck, ShoppingBasket, Users,
  Settings, Search, Bell, Plus, ArrowUpRight, ArrowDownRight, Check,
  MoreHorizontal, Sparkles, ChevronDown, CircleDollarSign, House,
  Menu, X, Trash2, Pencil, LogOut,
} from 'lucide-react'

import {
  getMembers,
  getExpenses,
  getChores,
  getShopping,
  createShoppingItem,
  createExpense,
  updateChore,
  updateShoppingItem,
  deleteExpense,
  deleteChore,
  deleteShoppingItem,
  deleteMember,
  todayLocal,
} from './services/api'

import {
  createChoreFull,
  completeChore,
  updateRecord,
  getBalances,
  createSettlement,
  setExpenseSplits,
} from './services/extra'

import './App.css'
import {
  installAuthFetch,
  UNAUTHORIZED_EVENT,
  getToken,
  setToken,
  getHouseId,
  setHouseId,
  clearSession,
  register,
  login,
  fetchMe,
  createHouse,
  joinHouse,
} from './services/auth'
installAuthFetch()

  const navigation = [
    { id: 'dashboard', label: 'ภาพรวม', icon: LayoutDashboard },
    { id: 'expenses', label: 'ค่าใช้จ่าย', icon: Wallet },
    { id: 'chores', label: 'งานบ้าน', icon: ClipboardCheck },
    { id: 'shopping', label: 'รายการซื้อของ', icon: ShoppingBasket },
    { id: 'members', label: 'สมาชิก', icon: Users },
  ]

  const money = value =>
    new Intl.NumberFormat('th-TH', {
      style: 'currency',
      currency: 'THB',
      maximumFractionDigits: 0,
    }).format(Number(value) || 0)

  const formatDate = value => {
    if (!value) return 'วันนี้'

    const text = String(value)
    const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
    const date = plain
      ? new Date(Number(plain[1]), Number(plain[2]) - 1, Number(plain[3]))
      : new Date(text)

    if (Number.isNaN(date.getTime())) return text

    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }
  const pad = n => String(n).padStart(2, '0')

const monthKey = value => {
  const text = String(value || '')
  const plain = /^(\d{4})-(\d{2})-\d{2}$/.exec(text)
  if (plain) return `${plain[1]}-${plain[2]}`
  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? '' : `${date.getFullYear()}-${pad(date.getMonth() + 1)}`
}

const currentMonthKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`
}

const monthLabel = key => {
  const [year, month] = key.split('-').map(Number)
  return new Date(year, month - 1, 1).toLocaleDateString('th-TH', { month: 'long', year: 'numeric' })
}

const dateKey = value => {
  if (!value) return ''
  const text = String(value)
  const plain = /^(\d{4}-\d{2}-\d{2})$/.exec(text)
  if (plain) return plain[1]
  const date = value instanceof Date ? value : new Date(text)
  return Number.isNaN(date.getTime())
    ? ''
    : `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const isOverdue = item => {
  const due = dateKey(item.day)
  return !item.done && Boolean(due) && due < dateKey(new Date())
}

const EXPENSE_CATEGORIES = ['รายการทั่วไป', 'ค่าเช่า', 'ค่าน้ำ-ค่าไฟ', 'อินเทอร์เน็ต', 'อาหาร', 'ของใช้ในบ้าน']
const CATEGORY_COLORS = ['#7c4dff', '#ff6fae', '#3d9bff', '#f5b829', '#25b57a', '#9aa0b4']

  
function Intro({ onStart }) {
  return (
    <main className="premium-intro">
      <div className="premium-bg-glow glow-left" />
      <div className="premium-bg-glow glow-right" />
      <div className="premium-grid" />

      <nav className="premium-nav">
        <div className="premium-brand">
          <div className="premium-brand-icon">
            <House size={24} />
          </div>
          <div>
            <strong>LivingSync</strong>
            <span>LIVE BETTER, TOGETHER</span>
          </div>
        </div>

        <div className="premium-nav-links">
          <a href="#intro-features">Features</a>
          <a href="#intro-preview">Our Home</a>
        </div>

        <button className="premium-nav-button" onClick={onStart}>
          Get Started <ArrowUpRight size={17} />
        </button>
      </nav>

      <section className="premium-hero">
        <div className="premium-copy">
          <div className="premium-eyebrow">
            <span className="premium-live-dot" />
            SMARTER SHARED LIVING
          </div>

          <h1>
            A better home
            <br />
            starts <span>together.</span>
          </h1>

          <p className="premium-description">
            จัดการชีวิตร่วมกันให้ง่ายขึ้นในทุกวัน
            <br />
            รวมค่าใช้จ่าย งานบ้าน และรายการของใช้
            <br />
            ไว้ในที่เดียว เพื่อบ้านที่ลงตัวกว่าเดิม
          </p>

          <div className="premium-actions">
            <button className="premium-start-button" onClick={onStart}>
              Get Started <ArrowUpRight size={19} />
            </button>
            <span className="premium-action-note">
              <Check size={15} /> Simple living starts here
            </span>
          </div>

          <div className="premium-features" id="intro-features">
            <div className="premium-feature">
              <span className="feature-icon purple"><Wallet size={19} /></span>
              <div>
                <strong>แชร์ค่าใช้จ่าย</strong>
                <small>โปร่งใส ตรวจสอบง่าย</small>
              </div>
            </div>

            <div className="premium-feature">
              <span className="feature-icon pink"><ClipboardCheck size={19} /></span>
              <div>
                <strong>จัดการงานบ้าน</strong>
                <small>แบ่งหน้าที่เป็นระบบ</small>
              </div>
            </div>

            <div className="premium-feature">
              <span className="feature-icon blue"><ShoppingBasket size={19} /></span>
              <div>
                <strong>รายการซื้อของ</strong>
                <small>ไม่พลาดของจำเป็น</small>
              </div>
            </div>
          </div>
        </div>

        <div className="premium-visual" id="intro-preview">
          <div className="premium-orbit orbit-a" />
          <div className="premium-orbit orbit-b" />
          <div className="premium-visual-glow" />

          <div className="premium-dashboard-card">
            <div className="premium-dashboard-top">
              <div className="premium-dashboard-brand">
                <House size={18} />
                <strong>LivingSync</strong>
              </div>
              <span className="premium-dashboard-menu">
                <MoreHorizontal size={20} />
              </span>
            </div>

            <div className="premium-dashboard-welcome">
              <div className="premium-welcome-icon"><House size={22} /></div>
              <div>
                <strong>บ้านของพวกเรา ✨</strong>
                <span>ทุกอย่างลงตัว เมื่อเราอยู่ด้วยกัน</span>
              </div>
            </div>

            <div className="premium-metric-grid">
              <div className="premium-metric">
                <span><Wallet size={16} /></span>
                <small>ค่าใช้จ่าย</small>
                <strong>฿12,450</strong>
                <em>เดือนนี้</em>
              </div>
              <div className="premium-metric">
                <span><ClipboardCheck size={16} /></span>
                <small>งานบ้าน</small>
                <strong>3 งาน</strong>
                <em>ที่ต้องทำ</em>
              </div>
              <div className="premium-metric">
                <span><ShoppingBasket size={16} /></span>
                <small>รายการซื้อของ</small>
                <strong>5 รายการ</strong>
                <em>ที่ต้องซื้อ</em>
              </div>
              <div className="premium-metric">
                <span><Users size={16} /></span>
                <small>สมาชิก</small>
                <strong>3 คน</strong>
                <em>ในบ้าน</em>
              </div>
            </div>

            <div className="premium-progress-card">
              <div className="premium-progress-heading">
                <div>
                  <strong>ความคืบหน้าของบ้าน</strong>
                  <span>งานบ้านที่ทำเสร็จแล้ว</span>
                </div>
                <b>75%</b>
              </div>
              <div className="premium-progress-track">
                <div />
              </div>
              <div className="premium-progress-bottom">
                <span><Check size={13} /> ทำเสร็จแล้ว 3 งาน</span>
                <span>เยี่ยมมาก!</span>
              </div>
            </div>

            <div className="premium-dashboard-footer">
              <span className="premium-avatar avatar-one">M</span>
              <span className="premium-avatar avatar-two">J</span>
              <span className="premium-avatar avatar-three">A</span>
              <small>บ้านของเรากำลังไปได้ดี 💜</small>
            </div>
          </div>

          <div className="premium-float-card premium-float-expense">
            <span className="premium-float-icon"><Wallet size={19} /></span>
            <div>
              <small>Shared expenses</small>
              <strong>จัดการง่ายขึ้น</strong>
            </div>
            <Check size={17} className="premium-float-check" />
          </div>

          <div className="premium-float-card premium-float-chore">
            <span className="premium-float-icon pink"><ClipboardCheck size={19} /></span>
            <div>
              <small>Daily chores</small>
              <strong>Done together ✨</strong>
            </div>
          </div>

          <div className="premium-home-orb">
            <div className="premium-home-symbol">
              <House size={76} strokeWidth={1.2} />
              <span>♥</span>
            </div>
          </div>
        </div>
      </section>

      <footer className="premium-footer">
        <span>© 2026 LivingSync</span>
        <span>MADE FOR A HAPPIER HOME <b>♥</b></span>
      </footer>
    </main>
  )
}


function Sidebar({
  active,
  setActive,
  mobileOpen,
  setMobileOpen,
  pendingChores,
  currentUser,
  house,
  onSwitchHouse,
  onLogout,
}) {
  return (
    <>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="ปิดเมนู"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><House size={23} /></div>
          <div>
            <strong>LivingSync</strong>
            <span>live better, together</span>
          </div>
          <button
            className="mobile-close icon-button"
            onClick={() => setMobileOpen(false)}
            aria-label="ปิดเมนู"
          >
            <X size={19} />
          </button>
        </div>

        <button
          type="button"
          className="workspace workspace-button"
          title="สลับหรือเข้าร่วมบ้านอื่น"
          onClick={() => {
            setMobileOpen(false)
            onSwitchHouse()
          }}
        >
          <span className="workspace-icon"><House size={18} /></span>
          <span className="workspace-text">
            <b>{house.name}</b>
            <small>แตะเพื่อสลับบ้าน</small>
          </span>
          <ChevronDown size={16} className="muted-icon" />
        </button>

        <p className="nav-caption">เมนูหลัก</p>

        <nav className="nav-list">
          {navigation.map(item => {
            const Icon = item.icon

            return (
              <button
                key={item.id}
                className={`nav-item ${active === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActive(item.id)
                  setMobileOpen(false)
                }}
              >
                <Icon size={19} />
                <span>{item.label}</span>
                {item.id === 'chores' && pendingChores > 0 && (
                  <span className="nav-count">{pendingChores}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="tip-card">
            <div className="tip-spark"><Sparkles size={17} /></div>
            <b>บ้านน่าอยู่ เริ่มที่เรา ✨</b>
            <p>ช่วยกันคนละนิด บ้านก็น่าอยู่ขึ้นเยอะเลย</p>
          </div>

          <button className="nav-item logout" onClick={onLogout}>
            <LogOut size={19} />
            <span>ออกจากระบบ</span>
          </button>

          <div className="profile-mini">
            <div className="avatar avatar-lavender">{currentUser.initials}</div>
            <div>
              <b>{currentUser.name}</b>
              <small>{currentUser.role}</small>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

 function Header({
  activeLabel,
  setMobileOpen,
  onAdd,
  search,
  setSearch,
  searchDisabled,
  notifications = [],
  onNavigate,
}) {
  const [open, setOpen] = useState(false)

  return (
    <header className="topbar">
      <button
        className="mobile-menu icon-button"
        onClick={() => setMobileOpen(true)}
        aria-label="เปิดเมนู"
      >
        <Menu size={21} />
      </button>

      <div className="breadcrumb">
        พื้นที่ของฉัน <span>/</span> <b>{activeLabel}</b>
      </div>

      <div className="top-actions">
        <label className="search-box">
          <Search size={17} />
          <input
            placeholder={searchDisabled ? 'ค้นหาได้ในหน้ารายการ' : 'ค้นหาในหน้านี้...'}
            aria-label="ค้นหา"
            value={search}
            onChange={event => setSearch(event.target.value)}
            disabled={searchDisabled}
          />
        </label>

        <div className="notif-wrap">
          <button
            className="icon-button notification"
            aria-label="การแจ้งเตือน"
            aria-expanded={open}
            onClick={() => setOpen(value => !value)}
          >
            <Bell size={19} />
            {notifications.length > 0 && <i />}
          </button>

          {open && (
            <>
              <button className="notif-scrim" aria-label="ปิดการแจ้งเตือน" onClick={() => setOpen(false)} />
              <div className="notif-panel" role="dialog" aria-label="การแจ้งเตือน">
                <div className="notif-head">
                  <b>การแจ้งเตือน</b>
                  <span>{notifications.length} รายการ</span>
                </div>

                {notifications.length ? (
                  notifications.map(item => (
                    <button
                      key={item.id}
                      className={`notif-item notif-${item.tone}`}
                      onClick={() => {
                        setOpen(false)
                        onNavigate(item.target)
                      }}
                    >
                      <b>{item.text}</b>
                      {item.detail && <span>{item.detail}</span>}
                    </button>
                  ))
                ) : (
                  <p className="empty-state">ไม่มีอะไรค้างอยู่ 🎉</p>
                )}
              </div>
            </>
          )}
        </div>

        <button className="button button-primary top-add" onClick={onAdd}>
          <Plus size={17} /> เพิ่มรายการ
        </button>
      </div>
    </header>
  )
}

  function StatCard({ title, value, detail, icon: Icon, tone, trend = 'neutral' }) {
    return (
      <article className="stat-card">
        <div className="stat-top">
          <span>{title}</span>
          <span className={`stat-icon ${tone}`}><Icon size={20} /></span>
        </div>

        <div className="stat-value">{value}</div>

        <div className="stat-foot">
          <span className={trend === 'up' ? 'trend-up' : 'trend-neutral'}>
            {trend === 'up' ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {' '}{detail}
          </span>
        </div>
      </article>
    )
  }
function CategoryChart({ expenses }) {
  const totals = expenses.reduce((acc, item) => {
    const key = item.category || 'อื่นๆ'
    acc[key] = (acc[key] || 0) + Number(item.amount || 0)
    return acc
  }, {})
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1])
  const total = rows.reduce((sum, [, value]) => sum + value, 0)
  const radius = 54
  const circumference = 2 * Math.PI * radius
  let offset = 0

  return (
    <article className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h2>ค่าใช้จ่ายแยกตามหมวด</h2>
          <p>เฉพาะเดือนนี้</p>
        </div>
      </div>

      {total > 0 ? (
        <div className="chart-body">
          <svg viewBox="0 0 140 140" className="donut" role="img" aria-label="กราฟสัดส่วนค่าใช้จ่ายตามหมวด">
            <circle cx="70" cy="70" r={radius} fill="none" stroke="#efe8ff" strokeWidth="20" />
            {rows.map(([name, value], index) => {
              const length = (value / total) * circumference
              const circle = (
                <circle
                  key={name}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={CATEGORY_COLORS[index % CATEGORY_COLORS.length]}
                  strokeWidth="20"
                  strokeDasharray={`${length} ${circumference - length}`}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 70 70)"
                />
              )
              offset += length
              return circle
            })}
            <text x="70" y="66" textAnchor="middle" className="donut-label">รวม</text>
            <text x="70" y="84" textAnchor="middle" className="donut-value">{money(total)}</text>
          </svg>

          <ul className="chart-legend">
            {rows.map(([name, value], index) => (
              <li key={name}>
                <i style={{ background: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }} />
                <span>{name}</span>
                <b>{money(value)}</b>
                <small>{Math.round((value / total) * 100)}%</small>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="empty-state">เดือนนี้ยังไม่มีค่าใช้จ่าย</p>
      )}
    </article>
  )
}
  function Dashboard({
    expenses,
    chores,
    shopping,
    members,
    toggleChore,
    toggleShopping,
    setActive,
    onAddExpense,
    currentUser,
  }) {
    const total = expenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const monthExpenses = expenses.filter(item => monthKey(item.date) === currentMonthKey())
    const monthTotal = monthExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const pending = chores.filter(item => !item.done).length
    const shoppingLeft = shopping.filter(item => !item.checked).length
    const completedChores = chores.filter(item => item.done).length
    const choreProgress = chores.length
    ? Math.round((completedChores / chores.length) * 100)
    : 0

    return (
      <div className="page-content">
        <section className="welcome-row">
          <div>
            <div className="eyebrow"><Sparkles size={15} /> MONDAY MOOD, EVERY DAY</div>
            <h1>สวัสดี, {currentUser.name} <span className="wave">✿</span></h1>
            <p>มาเช็กกันหน่อยว่าวันนี้บ้านของเรามีอะไรบ้าง 💜</p>
          </div>

          <div className="welcome-art">
            <span className="art-sun">✦</span>
            <span className="art-house">⌂</span>
            <span className="art-heart">♡</span>
          </div>
        </section>

        <section className="stats-grid">
          <StatCard
            title="ค่าใช้จ่ายเดือนนี้"
            value={money(monthTotal)}
            detail="รวมรายการของเดือนนี้"
            icon={Wallet}
                tone="tone-purple"
          />
          <StatCard
            title="งานบ้านที่ต้องทำ"
            value={`${pending} งาน`}
            detail="อย่าลืมช่วยกันนะ"
            icon={ClipboardCheck}
            tone="tone-pink"
          />
          <StatCard
            title="ของที่ต้องซื้อ"
            value={`${shoppingLeft} รายการ`}
            detail="ในรายการซื้อของ"
            icon={ShoppingBasket}
            tone="tone-blue"
          />
          <StatCard
            title="สมาชิกในบ้าน"
            value={`${members.length} คน`}
            detail="บ้านเล็ก ๆ ของเรา"
            icon={Users}
            tone="tone-yellow"
          />
        </section>

  <section className="house-pulse">
    <div className="pulse-heading">
      <div>
        <div className="eyebrow">YOUR HOUSEHOLD</div>
        <h2>ความคืบหน้าของบ้านเรา 🏡</h2>
        <p>มาดูกันว่าวันนี้เราช่วยกันดูแลบ้านไปถึงไหนแล้ว</p>
      </div>
      <div className="pulse-badge">
        <Sparkles size={15} />
        Living together
      </div>
    </div>

    <div className="pulse-content">
      <div className="pulse-progress">
        <div className="pulse-progress-top">
          <span>งานบ้านที่ทำเสร็จแล้ว</span>
          <strong>{choreProgress}%</strong>
        </div>
        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${choreProgress}%` }}
          />
        </div>
        <small>
          เสร็จแล้ว {completedChores} จาก {chores.length} งาน
        </small>
      </div>

      <div className="pulse-divider" />

      <div className="pulse-mini-stat">
        <span className="pulse-mini-icon purple">฿</span>
        <div>
          <small>ค่าใช้จ่ายทั้งหมด</small>
          <strong>{money(total)}</strong>
        </div>
      </div>

      <div className="pulse-mini-stat">
        <span className="pulse-mini-icon pink">✓</span>
        <div>
          <small>งานที่ยังเหลือ</small>
          <strong>{pending} งาน</strong>
        </div>
      </div>

      <div className="pulse-mini-stat">
        <span className="pulse-mini-icon blue">🛍</span>
        <div>
          <small>ของที่ยังต้องซื้อ</small>
          <strong>{shoppingLeft} รายการ</strong>
        </div>
      </div>
    </div>
  </section>

<section className="chart-section">
  <CategoryChart expenses={monthExpenses} />
  </section>

      <section className="content-grid">
          <article className="panel expenses-panel">
            <div className="panel-heading">
              <div>
                <h2>ค่าใช้จ่ายล่าสุด</h2>
                <p>ช่วยกันแชร์อย่างสบายใจ</p>
              </div>
              <button className="text-button" onClick={() => setActive('expenses')}>
                ดูทั้งหมด <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="expense-list">
              {expenses.slice(0, 4).map(item => (
                <div className="expense-row" key={item.id}>
                  <div className={`expense-symbol ${item.color || 'purple'}`}>
                    <CircleDollarSign size={19} />
                  </div>
                  <div className="expense-info">
                    <b>{item.title}</b>
                    <span>{item.category} · {formatDate(item.date)}</span>
                  </div>
                  <div className="expense-amount">
                    <b>{money(item.amount)}</b>
                    <span>จ่ายโดย {item.paidBy || 'ไม่ระบุ'}</span>
                  </div>
                </div>
              ))}

              {!expenses.length && (
                <p className="empty-state">ยังไม่มีค่าใช้จ่าย ลองเพิ่มรายการแรกกันเลย</p>
              )}
            </div>

            <button className="button button-soft full-button" onClick={onAddExpense}>
              <Plus size={16} /> เพิ่มค่าใช้จ่าย
            </button>
          </article>

          <article className="panel chores-panel">
            <div className="panel-heading">
              <div>
                <h2>งานบ้านของเรา</h2>
                <p>ทำทีละนิด บ้านก็น่าอยู่ ✨</p>
              </div>
              <button className="text-button" onClick={() => setActive('chores')}>
                ดูทั้งหมด <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="chore-list">
              {chores.slice(0, 4).map(item => (
                <div className={`chore-row ${item.done ? 'is-done' : ''}`} key={item.id}>
                  <button
                    className={`check-circle ${item.done ? 'checked' : ''}`}
                    onClick={() => toggleChore(item.id)}
                    aria-label="เปลี่ยนสถานะงานบ้าน"
                  >
                    {item.done && <Check size={14} />}
                  </button>
                  <span className="chore-emoji">{item.icon || '🧹'}</span>
                  <div className="chore-info">
                    <b>{item.title}</b>
                    <span>{item.assignee || 'ยังไม่ระบุ'} · {formatDate(item.day)}</span>
                  </div>
                </div>
              ))}

              {!chores.length && <p className="empty-state">ยังไม่มีงานบ้าน</p>}
            </div>

            <button className="button button-soft full-button" onClick={() => setActive('chores')}>
              <ClipboardCheck size={16} /> จัดการงานบ้าน
            </button>
          </article>
        </section>

        <section className="content-grid lower-grid">
          <article className="panel shopping-panel">
            <div className="panel-heading">
              <div>
                <h2>ของที่ต้องซื้อ 🛍️</h2>
                <p>เติมของให้บ้านพร้อมเสมอ</p>
              </div>
              <button className="text-button" onClick={() => setActive('shopping')}>
                ดูทั้งหมด <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="shopping-list">
              {shopping.slice(0, 4).map(item => (
                <label
                  className={`shopping-row ${item.checked ? 'shopping-done' : ''}`}
                  key={item.id}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(item.checked)}
                    onChange={() => toggleShopping(item.id)}
                  />
                  <span className="shopping-title">{item.title}</span>
                  <span className="shopping-amount">{item.amount ?? item.quantity}</span>
                </label>
              ))}

              {!shopping.length && <p className="empty-state">ยังไม่มีรายการซื้อของ</p>}
            </div>
          </article>

          <article className="panel members-panel">
            <div className="panel-heading">
              <div>
                <h2>สมาชิกบ้านเรา</h2>
                <p>อยู่ด้วยกัน แบ่งปันกัน</p>
              </div>
              <button className="text-button" onClick={() => setActive('members')}>
                ดูทั้งหมด <ArrowUpRight size={15} />
              </button>
            </div>

            <div className="member-list">
              {members.map(member => (
                <div className="member-row" key={member.id}>
                  <div className={`avatar avatar-${member.color || 'lavender'}`}>
                    {member.initials || member.name?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="member-info">
                    <b>{member.name}</b>
                    <span>{member.role || 'สมาชิก'}</span>
                  </div>
                  <span className="online-dot" title="สมาชิก" />
                </div>
              ))}

              {!members.length && <p className="empty-state">ยังไม่มีสมาชิก</p>}
            </div>
          </article>
        </section>

        <div className="footer-note">
          <span>💜</span> Made with love for a happier home <span>·</span> LivingSync
        </div>
      </div>
    )
  }

  function DeleteButton({ label, onClick }) {
    return (
      <button
        type="button"
        className="icon-button"
        title={label}
        aria-label={label}
        onClick={onClick}
      >
        <Trash2 size={17} />
      </button>
    )
  }
  const splitFrom = (names, excluded) =>
  excluded.length ? names.filter(name => !excluded.includes(name)) : []

const isUnset = value => !value || value === 'ยังไม่ระบุ' || value === 'ไม่ระบุ'

function EditButton({ label, onClick }) {
  return (
    <button type="button" className="icon-button" title={label} aria-label={label} onClick={onClick}>
      <Pencil size={17} />
    </button>
  )
}

function SplitPicker({ names, excluded, onChange }) {
  const toggle = name =>
    onChange(excluded.includes(name) ? excluded.filter(item => item !== name) : [...excluded, name])

  return (
    <fieldset className="split-picker">
      <legend>หารกับใคร</legend>
      <div className="split-options">
        {names.map(name => (
          <label key={name} className="split-option">
            <input
              type="checkbox"
              checked={!excluded.includes(name)}
              onChange={() => toggle(name)}
            />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function BalanceCard({ data, memberNames, onSettle }) {
  const { balances = [], transfers = [] } = data || {}
  const strangers = balances.filter(item => !memberNames.includes(item.name))

  return (
    <section className="panel balance-panel">
      <div className="panel-heading">
        <div>
          <h2>ใครต้องจ่ายใครเท่าไร</h2>
          <p>คำนวณจากค่าใช้จ่ายทั้งหมดที่ยังไม่ได้เคลียร์</p>
        </div>
      </div>

      {strangers.length > 0 && (
        <p className="form-notice">
          พบชื่อที่ไม่ได้เป็นสมาชิกในบ้าน: {strangers.map(item => item.name).join(', ')}
          {' '}ลองกดแก้ไขรายการแล้วเปลี่ยนผู้จ่ายให้ตรงกับสมาชิก ยอดด้านล่างอาจคลาดเคลื่อน
        </p>
      )}

      {transfers.length ? (
        <div className="transfer-list">
          {transfers.map(item => (
            <div className="transfer-row" key={`${item.from}-${item.to}`}>
              <span className="transfer-names">
                <b>{item.from}</b> <ArrowUpRight size={15} /> <b>{item.to}</b>
              </span>
              <strong>{money(item.amount)}</strong>
              <button type="button" className="button button-soft" onClick={() => onSettle(item)}>
                <Check size={15} /> เคลียร์ยอดแล้ว
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-state">ไม่มียอดค้างจ่าย 🎉</p>
      )}

      <div className="balance-chips">
        {balances.map(item => (
          <span
            key={item.name}
            className={`balance-chip ${item.net > 0 ? 'chip-plus' : item.net < 0 ? 'chip-minus' : ''}`}
          >
            {item.name} {item.net > 0 ? '+' : ''}{money(item.net)}
          </span>
        ))}
      </div>
    </section>
  )
}

function EditModal({ type, item, memberNames, onClose, onSave }) {
  const currentPerson = type === 'expenses' ? item.paidBy : item.assignee
  const people = [...new Set([isUnset(currentPerson) ? '' : currentPerson, ...memberNames].filter(Boolean))]

  const [title, setTitle] = useState(item.title || '')
  const [amount, setAmount] = useState(type === 'expenses' ? String(item.amount ?? '') : '')
  const [quantity, setQuantity] = useState(type === 'shopping' ? String(item.quantity ?? item.amount ?? '') : '')
  const [person, setPerson] = useState(isUnset(currentPerson) ? '' : currentPerson)
  const [category, setCategory] = useState(item.category || 'รายการทั่วไป')
  const [date, setDate] = useState(dateKey(type === 'expenses' ? item.date : item.day))
  const [repeatType, setRepeatType] = useState(item.repeat_type || 'none')
  const [rotate, setRotate] = useState(Boolean(item.rotate))
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const headings = {
    expenses: 'แก้ไขค่าใช้จ่าย',
    chores: 'แก้ไขงานบ้าน',
    shopping: 'แก้ไขรายการซื้อของ',
  }

  const save = async event => {
    event.preventDefault()
    if (!title.trim()) return

    let changes
    if (type === 'expenses') {
      if (!amount || Number(amount) <= 0) {
        setError('กรุณาใส่จำนวนเงินให้ถูกต้อง')
        return
      }
      changes = {
        title: title.trim(),
        amount: Number(amount),
        category,
        paid_by: person || people[0],
        ...(date ? { expense_date: date } : {}),
      }
    } else if (type === 'chores') {
      changes = {
        title: title.trim(),
        due_date: date || null,
        repeat_type: repeatType,
        rotate: repeatType === 'weekly' && rotate,
        ...(person ? { assigned_to: person } : {}),
      }
    } else {
      changes = { title: title.trim(), quantity: quantity.trim() || '1 รายการ' }
    }

    setSaving(true)
    setError('')
    try {
      await onSave(type, item.id, changes)
      onClose()
    } catch (saveError) {
      setError(saveError.message || 'บันทึกการแก้ไขไม่สำเร็จ')
      setSaving(false)
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form className="modal" onSubmit={save}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">LIVING TOGETHER</span>
            <h2>{headings[type]} ✏️</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="ปิด">
            <X size={19} />
          </button>
        </div>

        <label>
          ชื่อรายการ
          <input autoFocus value={title} onChange={event => setTitle(event.target.value)} required />
        </label>

        {type === 'expenses' && (
          <>
            <label>
              จำนวนเงิน (บาท)
              <input type="number" min="1" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} required />
            </label>
            <label>
              หมวดหมู่
              <select value={category} onChange={event => setCategory(event.target.value)}>
                {[...new Set([category, ...EXPENSE_CATEGORIES])].map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          </>
        )}

        {type !== 'shopping' && (
          <label>
            {type === 'expenses' ? 'ผู้จ่าย' : 'ผู้รับผิดชอบ'}
            <select value={person || (type === 'expenses' ? people[0] : '')} onChange={event => setPerson(event.target.value)}>
              {type === 'chores' && <option value="">ไม่ระบุ</option>}
              {people.map(name => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}

        {type !== 'shopping' && (
          <label>
            {type === 'expenses' ? 'วันที่จ่าย' : 'วันครบกำหนด'}
            <input type="date" value={date} onChange={event => setDate(event.target.value)} />
          </label>
        )}

        {type === 'chores' && (
          <>
            <label>
              ความถี่
              <select value={repeatType} onChange={event => setRepeatType(event.target.value)}>
                <option value="none">ไม่ซ้ำ</option>
                <option value="weekly">ทุกสัปดาห์</option>
              </select>
            </label>
            {repeatType === 'weekly' && (
              <label className="check-row">
                <input type="checkbox" checked={rotate} onChange={event => setRotate(event.target.checked)} />
                สลับผู้รับผิดชอบให้อัตโนมัติทุกรอบ
              </label>
            )}
          </>
        )}

        {type === 'shopping' && (
          <label>
            จำนวน
            <input value={quantity} onChange={event => setQuantity(event.target.value)} placeholder="เช่น 2 ขวด" />
          </label>
        )}

        {error && <p className="form-notice">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="button button-plain" onClick={onClose}>
            ยกเลิก
          </button>
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
          </button>
        </div>
      </form>
    </div>
  )
}
  function ListPage({
  type,
  search,
  expenses,
  chores,
  shopping,
  members,
  toggleChore,
  toggleShopping,
  addExpense,
  onAdd,
  onJoin,
  memberNames,
  houseCode,
  deleteExpenseItem,
  deleteChoreItem,
  deleteShoppingItemById,
  deleteMemberItem,
  balanceData,
  onSettle,
  onEdit,
}) {
  const titles = {
    expenses: ['ค่าใช้จ่าย', 'จัดการค่าใช้จ่ายที่แชร์กันในบ้าน'],
    chores: ['งานบ้าน', 'แบ่งหน้าที่และติดตามงานบ้านของทุกคน'],
    shopping: ['รายการซื้อของ', 'จดรายการของใช้ส่วนกลางที่ต้องซื้อ'],
    members: ['สมาชิก', 'สมาชิกในบ้านของพวกเรา'],
  }

  const [newTitle, setNewTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [assignee, setAssignee] = useState('')
  const [expenseCategory, setExpenseCategory] = useState('รายการทั่วไป')
  const [excluded, setExcluded] = useState([])
  const [notice, setNotice] = useState('')
  const [copied, setCopied] = useState(false)
  const [month, setMonth] = useState(currentMonthKey())
  const title = titles[type]?.[0] || 'ภาพรวม'
  const payer = memberNames.includes(assignee) ? assignee : memberNames[0]

  const query = search.trim().toLowerCase()
  const hit = (...fields) =>
    !query || fields.some(field => String(field ?? '').toLowerCase().includes(query))

  const monthOptions = [...new Set([currentMonthKey(), ...expenses.map(e => monthKey(e.date))])]
    .filter(Boolean)
    .sort()
    .reverse()

  const shownExpenses = expenses.filter(
    item =>
      (month === 'all' || monthKey(item.date) === month) &&
      hit(item.title, item.category, item.paidBy),
  )
  const shownChores = chores.filter(item => hit(item.title, item.assignee))
  const shownShopping = shopping.filter(item => hit(item.title))
  const shownMembers = members.filter(item => hit(item.name, item.role))

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(houseCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const submitExpense = async event => {
    event.preventDefault()

    if (!newTitle.trim()) return

    if (!memberNames.length) {
      setNotice('ต้องมีสมาชิกในบ้านอย่างน้อย 1 คนก่อน')
      return
    }

    if (!amount || Number(amount) <= 0) {
      setNotice('กรุณาใส่จำนวนเงินให้ถูกต้อง')
      return
    }

    if (excluded.length >= memberNames.length) {
      setNotice('เลือกคนหารอย่างน้อย 1 คน')
      return
    }

    try {
      await addExpense({
        title: newTitle.trim(),
        amount: Number(amount),
        paidBy: payer,
        category: expenseCategory,
        splitWith: splitFrom(memberNames, excluded),
      })

      setNotice('บันทึกค่าใช้จ่ายลงฐานข้อมูลสำเร็จ')
      setNewTitle('')
      setAmount('')
      setExcluded([])
    } catch (error) {
      setNotice(`บันทึกไม่สำเร็จ: ${error.message}`)
    }
  }

  return (
    <div className="page-content">
      <div className="page-title-row">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> LIVING TOGETHER</div>
          <h1>{title}</h1>
          <p>{titles[type]?.[1]}</p>
        </div>
        {type === 'members' ? (
          <button className="button button-primary" onClick={onJoin}>
            <Plus size={17} /> เข้าร่วมบ้าน
          </button>
        ) : (
          <button className="button button-primary" onClick={onAdd}>
            <Plus size={17} /> เพิ่มรายการ
          </button>
        )}
      </div>

      {type === 'expenses' && (
        <>
          <BalanceCard data={balanceData} memberNames={memberNames} onSettle={onSettle} />

          <div className="filter-bar">
            <label>
              เดือน
              <select value={month} onChange={event => setMonth(event.target.value)}>
                <option value="all">ทุกเดือน</option>
                {monthOptions.map(key => (
                  <option key={key} value={key}>{monthLabel(key)}</option>
                ))}
              </select>
            </label>
          </div>

          <section className="stats-grid compact-stats">
            <StatCard
              title="ยอดรวมที่บันทึก"
              value={money(shownExpenses.reduce((sum, item) => sum + Number(item.amount || 0), 0))}
              detail="ตามเดือนและคำค้นที่เลือก"
              icon={Wallet}
              tone="tone-purple"
            />
            <StatCard
              title="จำนวนรายการ"
              value={`${shownExpenses.length} รายการ`}
              detail="ค่าใช้จ่ายร่วมกัน"
              icon={CircleDollarSign}
              tone="tone-blue"
            />
          </section>

          <div className="panel table-panel">
            <h2>รายการค่าใช้จ่าย</h2>

            {shownExpenses.map(item => (
              <div className="expense-row" key={item.id}>
                <div className={`expense-symbol ${item.color || 'purple'}`}>
                  <CircleDollarSign size={19} />
                </div>
                <div className="expense-info">
                  <b>{item.title}</b>
                  <span>{item.category} · {formatDate(item.date)}</span>
                </div>
                <div className="expense-amount">
                  <b>{money(item.amount)}</b>
                  <span>จ่ายโดย {item.paidBy || 'ไม่ระบุ'}</span>
                </div>
                <EditButton label="แก้ไขค่าใช้จ่าย" onClick={() => onEdit('expenses', item)} />
                <DeleteButton label="ลบค่าใช้จ่าย" onClick={() => deleteExpenseItem(item.id)} />
              </div>
            ))}

            {!shownExpenses.length && <p className="empty-state">ยังไม่มีข้อมูล</p>}
          </div>
        </>
      )}

      {type === 'chores' && (
        <div className="panel table-panel">
          <h2>รายการงานบ้าน</h2>

          {shownChores.map(item => (
            <div
              className={`chore-row chore-row-large ${item.done ? 'is-done' : ''} ${isOverdue(item) ? 'is-overdue' : ''}`}
              key={item.id}
            >
              <button
                className={`check-circle ${item.done ? 'checked' : ''}`}
                onClick={() => toggleChore(item.id)}
                aria-label="เปลี่ยนสถานะงานบ้าน"
              >
                {item.done && <Check size={14} />}
              </button>
              <span className="chore-emoji">{item.icon || '🧹'}</span>
              <div className="chore-info">
                <b>{item.title}</b>
                <span>
                  ผู้รับผิดชอบ: {item.assignee || 'ยังไม่ระบุ'} · {formatDate(item.day)}
                </span>
                {item.repeat_type === 'weekly' && (
                  <span className="repeat-badge">🔁 ทุกสัปดาห์{item.rotate ? ' · สลับคน' : ''}</span>
                )}
              </div>
              <span className={`status-pill ${item.done ? 'status-done' : isOverdue(item) ? 'status-late' : 'status-pending'}`}>
                {item.done ? 'เสร็จแล้ว' : isOverdue(item) ? 'เลยกำหนด' : 'รอดำเนินการ'}
              </span>
              <EditButton label="แก้ไขงานบ้าน" onClick={() => onEdit('chores', item)} />
              <DeleteButton label="ลบงานบ้าน" onClick={() => deleteChoreItem(item.id)} />
            </div>
          ))}

          {!shownChores.length && <p className="empty-state">ยังไม่มีงานบ้าน</p>}
        </div>
      )}

      {type === 'shopping' && (
        <div className="panel table-panel">
          <h2>รายการที่ต้องซื้อ</h2>

          {shownShopping.map(item => (
            <div
              className={`shopping-row shopping-row-large ${item.checked ? 'shopping-done' : ''}`}
              key={item.id}
            >
              <input
                type="checkbox"
                checked={Boolean(item.checked)}
                onChange={() => toggleShopping(item.id)}
                aria-label={`ทำเครื่องหมาย ${item.title}`}
              />
              <span className="shopping-title">{item.title}</span>
              <span className="shopping-amount">{item.amount ?? item.quantity}</span>
              <EditButton label="แก้ไขรายการซื้อของ" onClick={() => onEdit('shopping', item)} />
              <DeleteButton label="ลบรายการซื้อของ" onClick={() => deleteShoppingItemById(item.id)} />
            </div>
          ))}

          {!shownShopping.length && <p className="empty-state">ยังไม่มีรายการซื้อของ</p>}
        </div>
      )}

      {type === 'members' && (
        <div className="panel invite-card">
          <div>
            <b>รหัสเชิญเข้าบ้าน</b>
            <p>ส่งรหัสนี้ให้เพื่อนร่วมบ้าน แล้วให้กดปุ่มเข้าร่วมบ้านเพื่อเข้ากลุ่ม</p>
          </div>
          <code className="invite-code">{houseCode}</code>
          <button type="button" className="button button-soft" onClick={copyCode}>
            {copied ? 'คัดลอกแล้ว' : 'คัดลอกรหัส'}
          </button>
        </div>
      )}

      {type === 'members' && (
        <div className="panel table-panel">
          <h2>สมาชิกในบ้าน</h2>

          {shownMembers.map(member => (
            <div className="member-row member-row-large" key={member.id}>
              <div className={`avatar avatar-${member.color || 'lavender'}`}>
                {member.initials || member.name?.slice(0, 2).toUpperCase()}
              </div>
              <div className="member-info">
                <b>{member.name}</b>
                <span>{member.role || 'สมาชิก'}</span>
              </div>
              <span className="member-badge">สมาชิก</span>
              <DeleteButton label="ลบสมาชิก" onClick={() => deleteMemberItem(member.id)} />
            </div>
          ))}

          {!shownMembers.length && <p className="empty-state">ยังไม่มีสมาชิก</p>}
        </div>
      )}

      {type === 'expenses' && (
        <form className="panel quick-form" onSubmit={submitExpense}>
          <h2>เพิ่มค่าใช้จ่าย</h2>

          <div className="form-grid">
            <label>
              ชื่อรายการ
              <input
                value={newTitle}
                onChange={event => setNewTitle(event.target.value)}
                placeholder="เช่น ค่าอินเทอร์เน็ต"
                required
              />
            </label>

            <label>
              จำนวนเงิน (บาท)
              <input
                type="number"
                min="1"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                placeholder="0.00"
                required
              />
            </label>

            <label>
              ผู้จ่าย
              <select value={payer || ''} onChange={event => setAssignee(event.target.value)}>
                {memberNames.map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>

            <label>
              หมวดหมู่
              <select value={expenseCategory} onChange={event => setExpenseCategory(event.target.value)}>
                {EXPENSE_CATEGORIES.map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          </div>

          <SplitPicker names={memberNames} excluded={excluded} onChange={setExcluded} />

          {notice && <p className="form-notice">{notice}</p>}

          <button className="button button-primary" type="submit">
            <Plus size={16} /> บันทึกค่าใช้จ่าย
          </button>
        </form>
      )}
    </div>
  )
}

  function AddModal({ onClose, onSave, active, memberNames }) {
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [person, setPerson] = useState(memberNames[0] || '')
  const [category, setCategory] = useState(
    active === 'chores' ? 'chores' : active === 'shopping' ? 'shopping' : 'expenses',
  )
  const [expenseCategory, setExpenseCategory] = useState('รายการทั่วไป')
  const [excluded, setExcluded] = useState([])
  const [dueDate, setDueDate] = useState('')
  const [repeatType, setRepeatType] = useState('none')
  const [rotate, setRotate] = useState(false)
  const [error, setError] = useState('')

  const save = async event => {
    event.preventDefault()

    if (!title.trim()) return

    if (category === 'expenses') {
      if (!memberNames.length) {
        setError('ต้องมีสมาชิกในบ้านอย่างน้อย 1 คนก่อน')
        return
      }
      if (!amount || Number(amount) <= 0) {
        setError('กรุณาใส่จำนวนเงินให้ถูกต้อง')
        return
      }
      if (excluded.length >= memberNames.length) {
        setError('เลือกคนหารอย่างน้อย 1 คน')
        return
      }
    }

    try {
      await onSave({
        type: category,
        title: title.trim(),
        amount: Number(amount) || 0,
        paidBy: person,
        category: expenseCategory,
        splitWith: category === 'expenses' ? splitFrom(memberNames, excluded) : [],
        dueDate,
        repeatType,
        rotate: repeatType === 'weekly' && rotate,
      })
      onClose()
    } catch (saveError) {
      setError(saveError.message || 'บันทึกรายการไม่สำเร็จ')
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form className="modal" onSubmit={save}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">LIVING TOGETHER</span>
            <h2>เพิ่มรายการใหม่ ✨</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label="ปิด">
            <X size={19} />
          </button>
        </div>

        <label>
          ประเภท
          <select value={category} onChange={event => setCategory(event.target.value)}>
            <option value="expenses">ค่าใช้จ่าย</option>
            <option value="chores">งานบ้าน</option>
            <option value="shopping">รายการซื้อของ</option>
          </select>
        </label>

        <label>
          ชื่อรายการ
          <input
            autoFocus
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder={
              category === 'chores'
                ? 'เช่น กวาดห้อง'
                : category === 'shopping'
                  ? 'เช่น น้ำยาซักผ้า'
                  : 'เช่น ค่าอินเทอร์เน็ต'
            }
            required
          />
        </label>

        {category === 'expenses' && (
          <>
            <label>
              จำนวนเงิน (บาท)
              <input
                type="number"
                min="1"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                placeholder="เช่น 500"
                required
              />
            </label>

            <label>
              หมวดหมู่
              <select value={expenseCategory} onChange={event => setExpenseCategory(event.target.value)}>
                {EXPENSE_CATEGORIES.map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
          </>
        )}

        {category !== 'shopping' && (
          <label>
            {category === 'expenses' ? 'ผู้จ่าย' : 'ผู้รับผิดชอบ'}
            <select value={person} onChange={event => setPerson(event.target.value)}>
              {category === 'chores' && <option value="">ไม่ระบุ</option>}
              {memberNames.map(name => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )}

        {category === 'expenses' && (
          <SplitPicker names={memberNames} excluded={excluded} onChange={setExcluded} />
        )}

        {category === 'chores' && (
          <>
            <label>
              วันครบกำหนด
              <input type="date" value={dueDate} onChange={event => setDueDate(event.target.value)} />
            </label>

            <label>
              ความถี่
              <select value={repeatType} onChange={event => setRepeatType(event.target.value)}>
                <option value="none">ไม่ซ้ำ</option>
                <option value="weekly">ทุกสัปดาห์</option>
              </select>
            </label>

            {repeatType === 'weekly' && (
              <label className="check-row">
                <input type="checkbox" checked={rotate} onChange={event => setRotate(event.target.checked)} />
                สลับผู้รับผิดชอบให้อัตโนมัติทุกรอบ
              </label>
            )}
          </>
        )}

        {error && <p className="form-notice">{error}</p>}

        <div className="modal-actions">
          <button type="button" className="button button-plain" onClick={onClose}>
            ยกเลิก
          </button>
          <button className="button button-primary" type="submit">
            <Plus size={16} /> บันทึกรายการ
          </button>
        </div>
      </form>
    </div>
  )
}

  function JoinModal({ onClose, onJoin, houseCode }) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [code, setCode] = useState('')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    const submit = async event => {
      event.preventDefault()

      if (!name.trim()) return

      if (code.trim().toUpperCase() !== houseCode) {
        setError('รหัสเชิญไม่ถูกต้อง ลองขอรหัสจากผู้ดูแลบ้านอีกครั้ง')
        return
      }

      setSaving(true)
      setError('')

      try {
        await onJoin({ name: name.trim(), email: email.trim() })
        onClose()
      } catch (joinError) {
        setError(joinError.message || 'เข้าร่วมบ้านไม่สำเร็จ')
        setSaving(false)
      }
    }

    return (
      <div
        className="modal-backdrop"
        onMouseDown={event => {
          if (event.target === event.currentTarget) onClose()
        }}
      >
        <form className="modal" onSubmit={submit}>
          <div className="modal-head">
            <div>
              <span className="eyebrow">LIVING TOGETHER</span>
              <h2>เข้าร่วมบ้าน 🏠</h2>
            </div>
            <button
              type="button"
              className="icon-button"
              onClick={onClose}
              aria-label="ปิด"
            >
              <X size={19} />
            </button>
          </div>

          <label>
            ชื่อของคุณ
            <input
              autoFocus
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="เช่น Jamie"
              required
            />
          </label>

          <label>
            อีเมล (ไม่บังคับ)
            <input
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="name@example.com"
            />
          </label>

          <label>
            รหัสเชิญ
            <input
              value={code}
              onChange={event => setCode(event.target.value)}
              placeholder="ใส่รหัสที่ได้รับ"
              required
            />
          </label>

          {error && <p className="form-notice">{error}</p>}

          <div className="modal-actions">
            <button type="button" className="button button-plain" onClick={onClose}>
              ยกเลิก
            </button>
            <button className="button button-primary" type="submit" disabled={saving}>
              <Plus size={16} /> {saving ? 'กำลังเข้าร่วม...' : 'เข้าร่วมบ้าน'}
            </button>
          </div>
        </form>
      </div>
    )
  }
  function AuthStage({ children }) {
  const handleMove = event => {
    const x = (event.clientX / window.innerWidth - 0.5) * 2
    const y = (event.clientY / window.innerHeight - 0.5) * 2
    event.currentTarget.style.setProperty('--mx', x.toFixed(3))
    event.currentTarget.style.setProperty('--my', y.toFixed(3))
  }

  return (
    <main className="auth-page" onMouseMove={handleMove}>
      <div className="auth-bg" aria-hidden="true">
        <span className="blob-wrap blob-a"><i className="blob" /></span>
        <span className="blob-wrap blob-b"><i className="blob" /></span>
        <span className="blob-wrap blob-c"><i className="blob" /></span>
        <svg className="auth-lines" viewBox="0 0 1200 800" preserveAspectRatio="none">
          <path d="M-50 520 C 200 380, 380 700, 640 520 S 1000 300, 1250 420" />
          <path d="M-50 640 C 260 520, 520 820, 820 600 S 1100 520, 1250 560" />
        </svg>
      </div>
      {children}
    </main>
  )
}
  function AuthScreen({ onAuthed }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const update = key => event => setForm(current => ({ ...current, [key]: event.target.value }))

  const switchMode = next => {
    setMode(next)
    setError('')
  }

  const submit = async event => {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const data =
        mode === 'login'
          ? await login({ email: form.email, password: form.password })
          : await register(form)
      setToken(data.token)
      onAuthed(data)
    } catch (submitError) {
      setError(submitError.message)
      setBusy(false)
    }
  }

  return (
    <AuthStage>
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">
          <div className="brand-mark"><House size={23} /></div>
          <div>
            <strong>LivingSync</strong>
            <span>live better, together</span>
          </div>
        </div>

        <div className="auth-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>
            เข้าสู่ระบบ
          </button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>
            สมัครสมาชิก
          </button>
        </div>

        {mode === 'register' && (
          <label>
            ชื่อที่ใช้แสดง
            <input value={form.name} onChange={update('name')} placeholder="เช่น gunny" required />
          </label>
        )}

        <label>
          อีเมล
          <input
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={update('email')}
            placeholder="name@example.com"
            required
          />
        </label>

        <label>
          รหัสผ่าน
          <input
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            value={form.password}
            onChange={update('password')}
            placeholder={mode === 'register' ? 'อย่างน้อย 8 ตัวอักษร' : 'รหัสผ่านของคุณ'}
            minLength={mode === 'register' ? 8 : undefined}
            required
          />
        </label>

        {error && <p className="form-notice">{error}</p>}

        <button className="button button-primary auth-submit" type="submit" disabled={busy}>
          {busy ? 'กำลังดำเนินการ...' : mode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก'}
        </button>

        {mode === 'register' && (
          <p className="auth-hint">
            ถ้าชื่อคุณอยู่ในรายชื่อบ้านอยู่แล้ว ให้ใช้ชื่อเดียวกันตอนสมัคร ระบบจะเชื่อมให้เมื่อเข้าร่วมบ้าน
          </p>
        )}
      </form>
    </AuthStage>
  )
}

function HousePicker({ user, houses, activeId, onPick, onAdd, onLogout, onCancel }) {
  const [houseName, setHouseName] = useState('')
  const [code, setCode] = useState('')
  const [memberName, setMemberName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  const submitCreate = async event => {
    event.preventDefault()
    if (!houseName.trim()) return

    setBusy('create')
    setError('')
    try {
      onAdd(await createHouse(houseName.trim()))
    } catch (createError) {
      setError(createError.message)
      setBusy('')
    }
  }

  const submitJoin = async event => {
    event.preventDefault()
    if (!code.trim()) return

    setBusy('join')
    setError('')
    try {
      onAdd(await joinHouse(code.trim(), memberName.trim()))
    } catch (joinError) {
      setError(joinError.message)
      setBusy('')
    }
  }

  return (
    <AuthStage>
      <div className="auth-card wide">
        <div className="picker-head">
          <div>
            <span className="eyebrow">LIVING TOGETHER</span>
            <h2>สวัสดี, {user.name} 👋</h2>
            <p className="auth-hint left">เลือกบ้านที่จะเข้า หรือสร้าง/เข้าร่วมบ้านใหม่</p>
          </div>
          <div className="picker-actions">
            {onCancel && (
              <button type="button" className="button button-plain" onClick={onCancel}>
                กลับ
              </button>
            )}
            <button type="button" className="button button-plain" onClick={onLogout}>
              ออกจากระบบ
            </button>
          </div>
        </div>

        {houses.length > 0 && (
          <div className="house-list">
            {houses.map(item => (
              <button
                key={item.id}
                type="button"
                className={`house-item ${item.id === activeId ? 'current' : ''}`}
                onClick={() => onPick(item)}
              >
                <span className="workspace-icon"><House size={18} /></span>
                <span className="house-item-info">
                  <b>{item.name}</b>
                  <small>ในชื่อ {item.member_name} · {item.role}</small>
                </span>
                {item.id === activeId && <span className="member-badge">ใช้อยู่</span>}
              </button>
            ))}
          </div>
        )}

        {error && <p className="form-notice">{error}</p>}

        <div className="picker-grid">
          <form className="picker-form" onSubmit={submitCreate}>
            <h3>สร้างบ้านใหม่</h3>
            <label>
              ชื่อบ้าน
              <input value={houseName} onChange={event => setHouseName(event.target.value)} placeholder="เช่น หอพักชั้น 3" required />
            </label>
            <button className="button button-primary" type="submit" disabled={busy !== ''}>
              {busy === 'create' ? 'กำลังสร้าง...' : 'สร้างบ้าน'}
            </button>
          </form>

          <form className="picker-form" onSubmit={submitJoin}>
            <h3>เข้าร่วมบ้านด้วยรหัสเชิญ</h3>
            <label>
              รหัสเชิญ
              <input value={code} onChange={event => setCode(event.target.value)} placeholder="เช่น LIV-AB12CD" required />
            </label>
            <label>
              ชื่อในบ้าน (ไม่บังคับ)
              <input value={memberName} onChange={event => setMemberName(event.target.value)} placeholder={user.name} />
            </label>
            <button className="button button-soft" type="submit" disabled={busy !== ''}>
              {busy === 'join' ? 'กำลังเข้าร่วม...' : 'เข้าร่วมบ้าน'}
            </button>
          </form>
        </div>
      </div>
    </AuthStage>)
}

export default function App() {
  const [showIntro, setShowIntro] = useState(
    () => sessionStorage.getItem('livingsync-intro-seen') !== 'true',
  )
  const [booting, setBooting] = useState(() => Boolean(getToken()))
  const [user, setUser] = useState(null)
  const [houses, setHouses] = useState([])
  const [houseId, setHouseIdState] = useState(() => Number(getHouseId()) || null)
  const [picking, setPicking] = useState(false)

  const startApp = () => {
    sessionStorage.setItem('livingsync-intro-seen', 'true')
    setShowIntro(false)
  }

  const chooseHouse = item => {
    setHouseId(item.id)
    setHouseIdState(item.id)
    setPicking(false)
  }

  const addHouse = item => {
    setHouses(items => (items.some(entry => entry.id === item.id) ? items : [...items, item]))
    chooseHouse(item)
  }

  const logout = () => {
    clearSession()
    setUser(null)
    setHouses([])
    setHouseIdState(null)
    setPicking(false)
  }

  const handleAuthed = ({ user: nextUser, houses: nextHouses }) => {
    setUser(nextUser)
    setHouses(nextHouses)

    const stored = Number(getHouseId())
    const target =
      nextHouses.find(entry => entry.id === stored) ||
      (nextHouses.length === 1 ? nextHouses[0] : null)

    if (target) {
      chooseHouse(target)
    } else {
      setHouseIdState(null)
      setPicking(true)
    }
  }

  // ถ้ามี token เดิมอยู่ ลองกู้เซสชัน
  useEffect(() => {
    if (!getToken()) return undefined

    let cancelled = false
    fetchMe()
      .then(data => {
        if (cancelled) return
        setUser(data.user)
        setHouses(data.houses)
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setBooting(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // token หมดอายุระหว่างใช้งาน: กลับไปหน้าล็อกอิน
  useEffect(() => {
    const onUnauthorized = () => {
      setUser(null)
      setHouses([])
      setHouseIdState(null)
      setPicking(false)
    }
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  if (showIntro) return <Intro onStart={startApp} />

  if (booting) {
    return (
      <main className="auth-page">
        <p className="auth-hint">กำลังโหลด...</p>
      </main>
    )
  }

  if (!user) return <AuthScreen onAuthed={handleAuthed} />

  const house = houses.find(entry => entry.id === houseId)

  if (!house || picking) {
    return (
      <HousePicker
        user={user}
        houses={houses}
        activeId={house?.id}
        onPick={chooseHouse}
        onAdd={addHouse}
        onLogout={logout}
        onCancel={house ? () => setPicking(false) : undefined}
      />
    )
  }

  return (
    <HouseApp
      key={house.id}
      user={user}
      house={house}
      onSwitchHouse={() => setPicking(true)}
      onLogout={logout}
    />
  )
}
  function HouseApp({ user, house, onSwitchHouse, onLogout }) {
  
  const [active, setActive] = useState('dashboard')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  

  const goTo = id => {
    setActive(id)
    setSearch('')
  }
  

  const [expenses, setExpenses] = useState([])
  const [chores, setChores] = useState([])
  const [shopping, setShopping] = useState([])
  const [members, setMembers] = useState([])
  const [balanceData, setBalanceData] = useState({ balances: [], transfers: [] })

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        setLoadError('')

        const [membersData, expensesData, choresData, shoppingData] = await Promise.all([
          getMembers(),
          getExpenses(),
          getChores(),
          getShopping(),
        ])

        if (cancelled) return

        setMembers(
          membersData.map(member => ({
            ...member,
            initials: member.name?.slice(0, 2).toUpperCase() || 'สมาชิก',
            color: 'lavender',
            role: member.role || 'สมาชิก',
          })),
        )

        setExpenses(
          expensesData.map(item => ({
            ...item,
            paidBy: item.paid_by || 'ไม่ระบุ',
            date: item.expense_date,
            color: 'purple',
          })),
        )

        setChores(
          choresData.map(item => ({
            ...item,
            assignee: item.assigned_to || 'ยังไม่ระบุ',
            day: item.due_date,
            done: Boolean(item.is_done),
          })),
        )

        setShopping(
          shoppingData.map(item => ({
            ...item,
            amount: item.quantity,
            checked: Boolean(item.is_checked),
          })),
        )
      } catch (error) {
        if (!cancelled) setLoadError(error.message || 'โหลดข้อมูลไม่สำเร็จ')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  // โหลดสรุปยอดค้างจ่ายใหม่ทุกครั้งที่ค่าใช้จ่ายหรือสมาชิกเปลี่ยน
  useEffect(() => {
    let cancelled = false
    getBalances()
      .then(data => {
        if (!cancelled) setBalanceData(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [expenses, members])

  const activeLabel = useMemo(
    () => navigation.find(item => item.id === active)?.label || 'ภาพรวม',
    [active],
  )

  const mapChore = item => ({
    ...item,
    assignee: item.assigned_to || 'ยังไม่ระบุ',
    day: item.due_date,
    done: Boolean(item.is_done),
  })

  const toggleChore = async id => {
    const item = chores.find(chore => chore.id === id)
    if (!item) return

    try {
      if (!item.done && item.repeat_type === 'weekly') {
        const { chore, next } = await completeChore(id)
        setChores(items => [
          ...(next ? [mapChore(next)] : []),
          ...items.map(entry => (entry.id === id ? { ...entry, ...mapChore(chore) } : entry)),
        ])
        return
      }

      const response = await updateChore(id, { done: !item.done })
      const updated = response.data || response

      setChores(items =>
        items.map(chore =>
          chore.id === id
            ? {
                ...chore,
                ...updated,
                assignee: updated.assigned_to ?? chore.assignee,
                day: updated.due_date ?? chore.day,
                done: updated.is_done ?? !item.done,
              }
            : chore,
        ),
      )
    } catch (error) {
      alert(`อัปเดตงานบ้านไม่สำเร็จ: ${error.message}`)
    }
  }

  const toggleShopping = async id => {
    const item = shopping.find(entry => entry.id === id)
    if (!item) return

    try {
      const response = await updateShoppingItem(id, { is_checked: !item.checked })
      const updated = response.data || response

      setShopping(items =>
        items.map(entry =>
          entry.id === id
            ? {
                ...entry,
                ...updated,
                amount: updated.quantity ?? entry.amount,
                checked: Boolean(updated.is_checked ?? !item.checked),
              }
            : entry,
        ),
      )
    } catch (error) {
      alert(`อัปเดตรายการซื้อของไม่สำเร็จ: ${error.message}`)
    }
  }

  const addExpense = async item => {
    const response = await createExpense({
      title: item.title,
      amount: Number(item.amount),
      paidBy: item.paidBy,
      category: item.category || 'รายการทั่วไป',
    })

    const saved = response.data || response

    if (item.splitWith?.length) {
      try {
        await setExpenseSplits(saved.id, item.splitWith)
      } catch (error) {
        alert(`บันทึกรายการแล้ว แต่บันทึกคนหารไม่สำเร็จ: ${error.message}`)
      }
    }

    setExpenses(items => [
      {
        ...saved,
        paidBy: saved.paid_by ?? item.paidBy ?? 'ไม่ระบุ',
        date: saved.expense_date ?? todayLocal(),
        color: 'purple',
      },
      ...items,
    ])
  }

  const addItem = async item => {
    if (item.type === 'shopping') {
      const response = await createShoppingItem({
        title: item.title,
        quantity: '1 รายการ',
        is_checked: false,
      })

      const savedItem = response.data || response

      setShopping(items => [
        {
          ...savedItem,
          amount: savedItem.quantity,
          checked: Boolean(savedItem.is_checked),
        },
        ...items,
      ])
      return
    }

    if (item.type === 'expenses') {
      await addExpense({ ...item, color: 'purple' })
      return
    }

    if (item.type === 'chores') {
      const response = await createChoreFull({
        title: item.title,
        is_done: false,
        repeat_type: item.repeatType || 'none',
        rotate: Boolean(item.rotate),
        ...(item.paidBy ? { assigned_to: item.paidBy } : {}),
        ...(item.dueDate ? { due_date: item.dueDate } : {}),
      })

      const saved = response.data || response
      setChores(items => [{ ...mapChore(saved), icon: '🧹' }, ...items])
    }
  }

  const deleteExpenseItem = async id => {
    if (!window.confirm('ต้องการลบค่าใช้จ่ายรายการนี้หรือไม่?')) return

    try {
      // รายการชั่วคราวที่ยังไม่ได้บันทึกลงฐานข้อมูล
      if (String(id).startsWith('temp-')) {
        setExpenses(items => items.filter(item => item.id !== id))
        return
      }

      await deleteExpense(id)
      setExpenses(items => items.filter(item => item.id !== id))
    } catch (error) {
      alert(`ลบค่าใช้จ่ายไม่สำเร็จ: ${error.message}`)
    }
  }

  const deleteChoreItem = async id => {
    if (!window.confirm('ต้องการลบงานบ้านรายการนี้หรือไม่?')) return

    try {
      // รายการชั่วคราวที่ยังไม่ได้บันทึกลงฐานข้อมูล
      if (String(id).startsWith('temp-')) {
        setChores(items => items.filter(item => item.id !== id))
        return
      }

      await deleteChore(id)
      setChores(items => items.filter(item => item.id !== id))
    } catch (error) {
      alert(`ลบงานบ้านไม่สำเร็จ: ${error.message}`)
    }
  }

  const deleteShoppingItemById = async id => {
    if (!window.confirm('ต้องการลบรายการซื้อของนี้หรือไม่?')) return

    try {
      await deleteShoppingItem(id)
      setShopping(items => items.filter(item => item.id !== id))
    } catch (error) {
      alert(`ลบรายการซื้อของไม่สำเร็จ: ${error.message}`)
    }
  }

  const deleteMemberItem = async id => {
    if (!window.confirm('ต้องการลบสมาชิกคนนี้หรือไม่?')) return

    try {
      await deleteMember(id)
      setMembers(items => items.filter(item => item.id !== id))
    } catch (error) {
      alert(`ลบสมาชิกไม่สำเร็จ: ${error.message}`)
    }
  }


  const settle = async transfer => {
    const text = `${transfer.from} โอนให้ ${transfer.to} ${money(transfer.amount)} เรียบร้อยแล้วใช่ไหม?`
    if (!window.confirm(text)) return

    try {
      await createSettlement({
        from_member: transfer.from,
        to_member: transfer.to,
        amount: transfer.amount,
      })
      setBalanceData(await getBalances())
    } catch (error) {
      alert(`เคลียร์ยอดไม่สำเร็จ: ${error.message}`)
    }
  }

  const editItem = async (type, id, changes) => {
    const response = await updateRecord(type, id, changes)
    const saved = response.data || response

    if (type === 'expenses') {
      setExpenses(items =>
        items.map(entry =>
          entry.id === id
            ? {
                ...entry,
                ...saved,
                paidBy: saved.paid_by ?? entry.paidBy,
                date: saved.expense_date ?? entry.date,
              }
            : entry,
        ),
      )
    } else if (type === 'chores') {
      setChores(items =>
        items.map(entry => (entry.id === id ? { ...entry, ...mapChore(saved) } : entry)),
      )
    } else {
      setShopping(items =>
        items.map(entry =>
          entry.id === id
            ? { ...entry, ...saved, amount: saved.quantity, checked: Boolean(saved.is_checked) }
            : entry,
        ),
      )
    }
  }

  const me = members.find(member => member.user_id === user.id)
const myName = me?.name || user.name
const currentUser = {
  name: myName,
  initials: myName.slice(0, 2).toUpperCase(),
  role: me?.role || 'สมาชิก',
}
  const memberNames = members.map(member => member.name)
  const pendingChores = chores.filter(chore => !chore.done).length

  const todayKey = dateKey(new Date())
  const shoppingLeft = shopping.filter(item => !item.checked).length

  const notifications = [
    ...chores.filter(isOverdue).map(item => ({
      id: `late-${item.id}`,
      tone: 'danger',
      text: `งาน "${item.title}" เลยกำหนดแล้ว`,
      detail: `ผู้รับผิดชอบ: ${item.assignee}`,
      target: 'chores',
    })),
    ...chores
      .filter(item => !item.done && dateKey(item.day) === todayKey)
      .map(item => ({
        id: `today-${item.id}`,
        tone: 'warn',
        text: `งาน "${item.title}" ครบกำหนดวันนี้`,
        detail: `ผู้รับผิดชอบ: ${item.assignee}`,
        target: 'chores',
      })),
    ...(shoppingLeft > 0
      ? [{ id: 'shopping', tone: 'info', text: `มีของที่ต้องซื้อ ${shoppingLeft} รายการ`, target: 'shopping' }]
      : []),
  ]

  const openAdd = () => setModalOpen(true)

  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        setActive={goTo}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        pendingChores={pendingChores}
        currentUser={currentUser}
        house={house}
        onSwitchHouse={onSwitchHouse}
        onLogout={onLogout}
      />

      <main className="main-area">
        <Header
          activeLabel={activeLabel}
          setMobileOpen={setMobileOpen}
          onAdd={openAdd}
          search={search}
          setSearch={setSearch}
          searchDisabled={active === 'dashboard'}
          notifications={notifications}
          onNavigate={goTo}
        />

        {loading && <p className="page-content">กำลังโหลดข้อมูล...</p>}

        {!loading && loadError && (
          <div className="page-content">
            <p className="form-notice">โหลดข้อมูลไม่สำเร็จ: {loadError}</p>
            <button className="button button-primary" onClick={() => window.location.reload()}>
              ลองโหลดใหม่
            </button>
          </div>
        )}

        {!loading && !loadError && (
          active === 'dashboard' ? (
            <Dashboard
              expenses={expenses}
              chores={chores}
              shopping={shopping}
              members={members}
              toggleChore={toggleChore}
              toggleShopping={toggleShopping}
              setActive={goTo}
              onAddExpense={openAdd}
              currentUser={currentUser}
            />
          ) : (
            <ListPage
              type={active}
              search={search}
              expenses={expenses}
              chores={chores}
              shopping={shopping}
              members={members}
              toggleChore={toggleChore}
              toggleShopping={toggleShopping}
              addExpense={addExpense}
              onAdd={openAdd}
              onJoin={onSwitchHouse}
              memberNames={memberNames}
              houseCode={house.invite_code}
              deleteExpenseItem={deleteExpenseItem}
              deleteChoreItem={deleteChoreItem}
              deleteShoppingItemById={deleteShoppingItemById}
              deleteMemberItem={deleteMemberItem}
              balanceData={balanceData}
              onSettle={settle}
              onEdit={(type, item) => setEditing({ type, item })}
            />
          )
        )}
      </main>

      {modalOpen && (
        <AddModal
          active={active}
          memberNames={memberNames}
          onClose={() => setModalOpen(false)}
          onSave={addItem}
        />
      )}

      {editing && (
        <EditModal
          type={editing.type}
          item={editing.item}
          memberNames={memberNames}
          onClose={() => setEditing(null)}
          onSave={editItem}
        />
      )}

    </div>
  )
}