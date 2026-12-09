(function () {
  // This component owns only the trip-list area of the existing dashboard.
  // The rest of the page and every other feature remain unchanged.
  function DashboardTrips(props) {
    return React.createElement('div', {
      className: 'dashboard-react-content',
      style: { display: 'contents' },
      dangerouslySetInnerHTML: { __html: props.markup }
    });
  }

  window.renderDashboardReact = function (markup) {
    var grid = document.getElementById('trips-grid');
    if (!grid || !window.React || !window.ReactDOM) return false;

    if (!grid.reactRoot) grid.reactRoot = ReactDOM.createRoot(grid);
    grid.reactRoot.render(React.createElement(DashboardTrips, { markup: markup }));
    return true;
  };
})();
