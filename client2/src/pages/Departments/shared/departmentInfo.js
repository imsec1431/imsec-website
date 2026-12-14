// Hero text for every department panel page, keyed by route (/Departments/<KEY>).
// TODO: replace placeholder years with the real ones.
const DEPARTMENT_INFO = {
  CSE: { title: "Department of Computer Science and Engineering", since: "B.Tech CSE Since 2002" },
  CS: { title: "Department of Computer Science", since: "B.Tech CS Since 2010" },
  "CSE-AIML": { title: "Department of CSE (Artificial Intelligence & Machine Learning)", since: "B.Tech CSE (AI&ML) Since 2020" },
  CSD: { title: "Department of Computer Science and Design", since: "B.Tech CSD Since 2021" },
  IT: { title: "Department of Information Technology", since: "B.Tech IT Since 2002" },
  ECE: { title: "Department of Electronics and Communication Engineering", since: "B.Tech ECE Since 2002" },
  BT: { title: "Department of Biotechnology", since: "B.Tech BT Since 2002" },
  ASH: { title: "Department of Applied Science and Humanities", since: "B.Tech CSE Since 2002" },
  MCA: { title: "Department of Computer Application", since: "MCA Since 2001" },
  MBA: { title: "Department of Master of Business Administration", since: "MBA Since 2003" },
  MTECH: { title: "Department of Master of Technology", since: "M.Tech Since 2010" },
};

export const getDepartmentInfo = (pathname = "") => {
  const m = pathname.match(/\/Departments\/([^/?#]+)/i);
  if (!m) return null;
  const key = Object.keys(DEPARTMENT_INFO).find(
    (k) => k.toLowerCase() === m[1].toLowerCase(),
  );
  return key ? DEPARTMENT_INFO[key] : null;
};

export default DEPARTMENT_INFO;
