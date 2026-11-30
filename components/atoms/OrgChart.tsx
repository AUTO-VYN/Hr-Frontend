"use client";
import React, { useEffect, useState } from "react";
import ApexTree from "apextree";
import { useCurrentUser } from "@/app/hooks/use-current-user";

const OrgChart = ({ data }) => {
  const user = useCurrentUser();
  const [chartsData, setChartsData] = useState([]);
  const [chartsRendered, setChartsRendered] = useState(false);



  useEffect(() => {
    setChartsData(data)
  }, [])

  useEffect(() => {
    console.log(chartsData.length, "chartsData.length")

    if (chartsData.length > 0 && !chartsRendered) {
      chartsData.forEach((graph, index) => {
        const data = { ...graph };
        const options: any = {
          contentKey: "data",
          width: "100%",
          height: 550,
          nodeWidth: 140,
          nodeHeight: 90,
          fontColor: "#fff",
          borderColor: "#333",
          childrenSpacing: 50,
          siblingSpacing: 25,
          direction: "top",
          enableExpandCollapse: true,
          enableZoomPan: true,
          maxZoomNodeSpan: 20,
          nodeTemplate: (content: any) =>
            `<div style='display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%; width: 100%; padding: 6px; box-sizing: border-box;'>
              <img style='width: 34px; height: 34px; border-radius: 50%; object-fit: cover; margin-bottom: 3px;' src='${content.imageURL}' alt='' />
              <div style="text-align: center; font-weight: 700; font-family: Arial, sans-serif; font-size: 10px; width: 100%; color: #1E293B; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${content.name}</div>
              <div style="text-align: center; font-weight: 600; font-family: Arial, sans-serif; font-size: 9px; width: 100%; color: #64748B; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${content.designation}</div>
            </div>`,
          canvasStyle: "background:transparent",
          enableToolbar: true,
        };
        const treeContainer = document.getElementById(`svg-tree-${index}`);
        if (treeContainer) {
          const tree = new ApexTree(treeContainer, options);
          tree.render(data);

          // Prevent excessive auto-zoom on small trees; keep actual 1:1 scale
          const svgEl = treeContainer.querySelector("svg");
          if (svgEl) {
            const vb = svgEl.viewBox?.baseVal;
            const containerWidth = treeContainer.clientWidth || 1000;
            const containerHeight = treeContainer.clientHeight || 550;
            if (vb && vb.width > 0 && vb.width < containerWidth) {
              const diffX = containerWidth - vb.width;
              const newX = vb.x - diffX / 2;
              const newW = containerWidth;
              const newH = Math.max(containerHeight, vb.height);
              svgEl.setAttribute("viewBox", `${newX} ${vb.y} ${newW} ${newH}`);
            }
          }
        } else {
          console.error(`Tree container ${index + 1} not found.`);
        }
      });
      setChartsRendered(true);
    }
  }, [chartsData, chartsRendered]);

  return (
    <div className="w-full overflow-hidden">
      {chartsData.length && (<>
        {chartsData.map((_, index) => (
          <div
            key={index}
            id={`svg-tree-${index}`}
            className={`col-span-1 p-4 rounded-lg ${index % 3 === 0 ? 'bg-[#dbeafe]' : index % 3 === 1 ? 'bg-[#dcfce7]' : 'bg-[#f3e8ff]'} shadow-lg`}
          >
            {/* Additional content can go here */}
          </div>))}
      </>)}
    </div>

  );
};

export default OrgChart;
