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
    Upload,
    Settings,
    Menu,
    X
} from 'lucide-react'

const links = [
    { id: 'dashboard', label: 'Dashboard', Icon: Home },
    { id: 'datasets', label: 'Datasets', Icon: Database },
    { id: 'analysis', label: 'Analysis', Icon: Settings },
    { id: 'upload', label: 'Upload dataset', Icon: Upload },
    { id: 'results', label: 'Results', Icon: BarChart3 },
]

interface Props {
    children: ReactNode
    connected: boolean
    loading: boolean
}

export default function DashboardShell({
    children,
    connected,
    loading
}: Props) {
    const [active, setActive] = useState('dashboard')
    const [menu, setMenu] = useState(false)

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

                <a
                    className='dashboard-brand'
                    href='#dashboard'
                    onClick={() => setActive('dashboard')}
                >
                    <Layers size={28} />
                    <span>KNN CLASSIFICATION</span>
                </a>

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
                        <a
                            key={id}
                            href={`#${id}`}
                            className={
                                active === id
                                    ? 'nav-link active'
                                    : 'nav-link'
                            }
                            onClick={() => {
                                setActive(id)
                                setMenu(false)
                            }}
                        >
                            <Icon size={19} />
                            {label}
                        </a>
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