import './App.css'
import Homepage from './homepage/homepage'
import Form from './form/Form'
import FormGenerator from './generator/Generator'
import SavedForms from './saved-forms/SavedForms'

function App() {
  const pathname = window.location.pathname

  return (
    <main className="app-shell">
      {pathname === '/' && <Homepage />}
      {pathname === '/form' && <Form showHomeButton />}
      {pathname === '/generator' && <FormGenerator />}
      {pathname === '/saved-forms' && <SavedForms />}
    </main>
  )
}

export default App
