import React, { useState } from 'react';
import { Search, FileText, X } from 'lucide-react';
import { Note } from '../../types';

interface SearchViewProps {
  searchQuery: string;
  searchResults: Note[];
  setView: (view: any) => void;
  onBack?: () => void;
  setSearchQuery: (query: string) => void;
  handleSearch: (query: string) => void;
  handleResearch: (query: string) => void;
  setSelectedNote: (note: Note) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  searchQuery, searchResults, setView, onBack, setSearchQuery, handleSearch, handleResearch, setSelectedNote,
}) => {
  const [tab, setTab] = useState<'web' | 'notes'>('notes');
  const openGoogleSearch = () => {
    const q = searchQuery.trim();
    if (!q) return;
    window.location.assign(`https://www.google.com/search?q=${encodeURIComponent(q)}`);
  };
  const query = searchQuery.trim();
  const clearSearch = () => {
    setSearchQuery('');
    handleSearch('');
  };

  return (
    <div className="flex flex-col w-full min-h-full bg-app-bg pb-[calc(5rem+var(--safe-bottom))]">
      <div className="sticky top-0 z-30 bg-app-card/95 backdrop-blur-md border-b border-app-border">
        <div className="flex items-center gap-2 px-4 py-2">
          <div className="flex-1 flex items-center gap-2 bg-app-bg px-3 h-10 rounded-xl border border-app-border focus-within:border-app-accent">
            <Search className="text-app-text-muted shrink-0" size={18} />
            <input
              autoFocus
              type="search"
              inputMode="search"
              placeholder={tab === 'web' ? 'Search Google...' : 'Search my notes...'}
              className="flex-1 bg-transparent text-sm text-app-text outline-none"
              value={searchQuery}
              onChange={e => { setSearchQuery(e.target.value); if (tab === 'notes') handleSearch(e.target.value); }}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  e.preventDefault();
                  if (tab === 'web') openGoogleSearch(); else handleSearch(searchQuery.trim());
                }
              }}
            />
            {searchQuery && <button type="button" onClick={clearSearch} className="rounded-lg p-1 text-app-text-muted hover:bg-app-card hover:text-app-text" aria-label="Clear search"><X size={16} /></button>}
          </div>
          <button onClick={onBack || (() => setView('home'))} className="text-sm font-bold text-app-text px-2">
            Cancel
          </button>
        </div>

        <div className="flex border-t border-app-border/40 px-4">
          <button 
            onClick={() => setTab('notes')} 
            className={`flex-1 py-2.5 text-sm font-bold border-b-2 transition-colors ${tab === 'notes' ? 'border-app-accent text-app-accent' : 'border-transparent text-app-text-muted'}`}
          >
            My Notes
          </button>
          <button 
            onClick={() => setTab('web')} 
            className={`flex-1 py-2.5 text-sm font-bold border-b-2 transition-colors ${tab === 'web' ? 'border-app-accent text-app-accent' : 'border-transparent text-app-text-muted'}`}
          >
            Google
          </button>
        </div>
      </div>

      <div className="flex-1 w-full">
        {tab === 'web' ? (
          <div className="p-4 space-y-4">
            <div className="rounded-2xl bg-app-card border border-app-border p-5 text-center">
              <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-white flex items-center justify-center shadow-sm">
                <span className="text-2xl font-black" aria-hidden="true">G</span>
              </div>
              <h2 className="text-lg font-extrabold text-app-text">Search Google</h2>
              <p className="mt-1 text-sm text-app-text-muted">Search the web directly through Google. No Google API key or cloud billing is used.</p>
              <button
                type="button"
                onClick={openGoogleSearch}
                disabled={!searchQuery.trim()}
                className="mt-4 w-full min-h-12 rounded-xl bg-app-accent text-white font-extrabold disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.99]"
              >
                Search Google
              </button>
            </div>
            <div className="rounded-xl bg-app-bg border border-app-border p-3 text-xs text-app-text-muted">
              Google opens the results using its own website. StudySnap does not scrape or proxy Google results.
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-3">
             {searchResults.length > 0 ? (
               searchResults.map(note => (
                <button 
                  key={note.id} 
                  onClick={() => { setSelectedNote(note); setView('note'); }} 
                  className="w-full p-4 rounded-xl bg-app-card border border-app-border flex items-center gap-3 text-left active:bg-app-bg"
                >
                  <div className="w-10 h-10 rounded-full bg-app-bg flex items-center justify-center text-app-accent shrink-0">
                    <FileText size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-app-text truncate">{note.title}</h3>
                    <p className="text-xs text-app-text-muted truncate mt-0.5">{note.content.substring(0, 100)}</p>
                  </div>
                </button>
              ))
             ) : (
               <div className="flex flex-col items-center justify-center py-20 text-app-text-muted">
                 <div className="w-16 h-16 rounded-full border-2 border-app-border flex items-center justify-center mb-4">
                    <Search size={32} />
                 </div>
                 <p className="font-bold text-sm">{query.length === 0 ? 'Search your notes' : query.length < 2 ? 'Keep typing' : 'No matching notes'}</p>
                 <p className="text-xs">{query.length === 0 ? 'Find a saved note by title or content.' : query.length < 2 ? 'Enter at least two characters to search.' : 'Try a different title, topic, or keyword.'}</p>
               </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};
