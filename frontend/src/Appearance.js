import { useState } from 'react';

const themes = {
    coast: 'Cream & Blue',
    forest: 'Forest',
    plum: 'Plum'
};

function Appearance({ children }) {
    const [theme, setTheme] = useState(() => {
        const saved = localStorage.getItem('appearance-theme');
        return Object.hasOwn(themes, saved) ? saved : 'coast';
    });
    const [dark, setDark] = useState(() => localStorage.getItem('appearance-mode') === 'dark');

    function changeTheme(event) {
        const next = event.target.value;
        setTheme(next);
        localStorage.setItem('appearance-theme', next);
    }

    function toggleMode() {
        setDark(!dark);
        localStorage.setItem('appearance-mode', dark ? 'light' : 'dark');
    }

    return (
        <div className="App" data-theme={theme} data-mode={dark ? 'dark' : 'light'}>
            <header className="site-header">
                <div className="header-inner">
                    <span className="site-name"><span className="site-mark" aria-hidden="true" />Account</span>
                    <div className="appearance-controls">
                        <label className="theme-picker">
                            <span>Theme</span>
                            <select value={theme} onChange={changeTheme}>
                                {Object.entries(themes).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                        </label>
                        <button className="mode-toggle" type="button" role="switch" aria-checked={dark} onClick={toggleMode}>
                            <span className="switch-track" aria-hidden="true" />
                            Dark mode
                        </button>
                    </div>
                </div>
            </header>
            <main className="page-content">{children}</main>
        </div>
    );
}

export default Appearance;
