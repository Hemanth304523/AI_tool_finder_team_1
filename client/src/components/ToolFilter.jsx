const ToolFilter = ({ setQuery }) => (
  <input
    placeholder="Search tools..."
    onChange={e => setQuery(e.target.value)}
    style={{ padding: "8px", width: "300px" }}
  />
);

export default ToolFilter;
