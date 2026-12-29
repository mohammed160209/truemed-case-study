import type React from 'react';

export function Uses() {
  return (
  <section className="uses" id="uses">
    <div className="sec-hd">
      <p className="label">Beyond medicine</p>
      <h2 className="h-lg blur-in">Wherever fakes cause&nbsp;harm</h2>
    </div>
    <div className="use-grid">
      <div className="use"><span className="ui-ic" style={{'--c':'#FCE7F3'} as React.CSSProperties}><svg viewBox="0 0 24 24"><path d="M9 3h6v4H9zM8 7h8l1 14H7z"/></svg></span><b>Cosmetics and skincare</b><p>Fake creams can carry harmful chemicals.</p></div>
      <div className="use"><span className="ui-ic" style={{'--c':'#E0F2FE'} as React.CSSProperties}><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg></span><b>Vehicle spare parts</b><p>Fake brake pads fail when it matters.</p></div>
      <div className="use"><span className="ui-ic" style={{'--c':'#DCFCE7'} as React.CSSProperties}><svg viewBox="0 0 24 24"><path d="M12 21V11M12 11c0-4 3-7 8-7 0 5-3 8-8 7zM12 14c0-3-2-6-7-6 0 4 2 7 7 6z"/></svg></span><b>Seeds and pesticides</b><p>A fake packet can cost a farmer a season.</p></div>
      <div className="use"><span className="ui-ic" style={{'--c':'#FEF3C7'} as React.CSSProperties}><svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 7h2M10 11l2 3h-2l2 3"/></svg></span><b>Chargers and batteries</b><p>Fake ones overheat and catch fire.</p></div>
      <div className="use"><span className="ui-ic" style={{'--c':'#EDE9FE'} as React.CSSProperties}><svg viewBox="0 0 24 24"><path d="M4 5h16v11H4zM8 20h8M12 16v4"/><path d="M8 9h8M8 12h5"/></svg></span><b>Certificates</b><p>Employers could check a degree in one scan.</p></div>
      <div className="use"><span className="ui-ic" style={{'--c':'#FFEDD5'} as React.CSSProperties}><svg viewBox="0 0 24 24"><path d="M8 3h8l-1 4v2l2 3v9H7v-9l2-3V7z"/></svg></span><b>Packaged food and drinks</b><p>Fake labels hide expired or unsafe stock.</p></div>
    </div>
  </section>
  );
}
