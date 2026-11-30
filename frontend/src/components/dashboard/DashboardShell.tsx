/**
 * Responsible for the navigation sidebar, application header,
 * mobile menu and API connection indicator.
 * @traceyomphile
 * 27-11-2026
 */

import { useState } from 'react'
import type { ReactNode } from 'react'
import {
    Activity,
    BarChart3,
    Database,
    Home,
    Layers,
    Menu,
    X,
    TrendingUp,
    FlaskConical,
    Crosshair
} from 'lucide-react'

export type DashboardView = 'dashboard' | 'datasets' | 'analysis'  | 'lab' | 'classification' | 'results'

const links = [
    { id: 'dashboard', label: 'Dashboard', Icon: Home },
    { id: 'datasets', label: 'Datasets', Icon: Database },
    { id: 'analysis', label: 'Analysis', Icon: TrendingUp },
    { id: 'lab', label: 'KNN Lab', Icon: FlaskConical },
    { id: 'classification', label: 'Classification Lab', Icon: Crosshair },
    { id: 'results', label: 'Results', Icon: BarChart3 },
] as const

interface Props {
    children: ReactNode
    connected: boolean
    loading: boolean
    view: DashboardView
    onNavigate: (view: DashboardView) => void
}

export default function DashboardShell({
    children,
    connected,
    loading,
    view,
    onNavigate
}: Props) {
    const [menu, setMenu] = useState(false)

    function navigate(next: DashboardView) {
        onNavigate(next)
        setMenu(false)
    }

    return (
        <div className="dashboard-shell">
            
            <header className='dashboard-header'>
                <button
                    className='menu-toggle'
                    aria-label='Toggle navigation'
                    aria-expanded={menu}
                    onClick={() => setMenu(!menu)}
                >
                    {menu ? <X /> : <Menu />}
                </button>

                <button
                    type="button"
                    className='dashboard-brand'
                    onClick={() => navigate('dashboard')}
                >
                    <Layers size={28} />
                    <span>KNN CLASSIFICATION</span>
                </button>

                <div className='connection'>
                    <span
                        className={
                            connected ? 'connected' : 'disconnected'
                        }
                    />

                    {loading
                        ? 'Checking API...'
                        : connected
                            ? 'API connected'
                            : 'API not verified'}
                </div>

            </header>

            <aside
                className={`dashboard-sidebar ${
                    menu ? 'is-open' : ''
                }`}
            >
                <nav aria-label='Dashboard navigation'>

                    {links.map(({ id, label, Icon }) => (
                        <button
                            type="button"
                            key={id}
                            className={
                                `nav-link ${view === id
                                    ? 'active'
                                    : ''
                                }`
                            }
                            aria-current={view === id
                                ? 'page'
                                : undefined
                            }
                            onClick={() => {
                                navigate(id)
                            }}
                        >
                            <Icon size={19} />
                            {label}
                        </button>
                    ))}

                </nav>

                <div className='sidebar-note'>
                    <Activity size={28} />
                    <strong>KNN Analysis</strong>

                    <p>
                        Explore, classify, and evaluate data
                        with K-Nearest Neighbours.
                    </p>
                </div>

            </aside>

            <main className='dashboard-content'>
                {children}
            </main>

        </div>    
    )
}