# ---- Flow (Dec 22): one set of spring physics (source/src/flow.js) and one file for each type of small movement. Runs last, so each type can wrap what the rest of the app has built
FLOWS = ['wait', 'lines', 'switch', 'keep', 'act', 'slide', 'find', 'play', 'bag', 'nums', 'isle', 'page']
rep('/* ===== Small moments =====\n', rd('flow.js') + '/* ===== Small moments =====\n')
rep('/* Hash routes: #Ahri opens', rd('drakes.js') + ''.join(rd(f'flow-{f}.js') for f in FLOWS) + '/* Hash routes: #Ahri opens')
k = h.index('</style>\n', h.index('data-rift-css')); h = h[:k] + rd('flow.css') + rd('drakes.css') + ''.join(rd(f'flow-{f}.css') for f in FLOWS) + h[k:]
