"""Adapt existing rail landmarks to accommodate the running service."""

def rails29(s):
    def change(before,after,n=1):
        nonlocal s
        assert s.count(before)==n,('Rail geometry changed',before)
        s=s.replace(before,after)
    # Lift the arch springings without changing the crown. The lower pair of
    # crossbars in the old truss left less than two metres above the rail.
    change('27+25*(1-((', '31+21*(1-((',3)
    # Meridian's lower island lies between the tracks. Narrow its pier at
    # carriage height and retain the upper steelwork on the same centreline.
    change('box(iron,0,34,0,5,39,5)', '''box(iron,0,41.75,0,5,23.5,5)
   box(steel,0,22.25,0,2.54,15.5,2.54)
   box(iron,0,29.79,0,4.16,.56,4.16)''')
    change('bound(0,0,2.56,2.56,54,23)', '''bound(0,0,1.3,1.3,29.51,23)
   bound(0,0,2.56,2.56,54,29.51)''')
    return s
