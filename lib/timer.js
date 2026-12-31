// Measures how long JavaScript and the graphics card need for a frame, in milliseconds
export function createTimer(gl) {
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const waiting = [];
  let start = 0;
  let query = null;
  return {
    cpu: 0,
    gpu: null,                       // stays null if the browser cannot measure it
    begin() {
      start = performance.now();
      if (!ext || waiting.length > 4) return;
      query = gl.createQuery();
      gl.beginQuery(ext.TIME_ELAPSED_EXT, query);
    },
    end() {
      this.cpu += (performance.now() - start - this.cpu) * 0.05;
      if (query) {
        gl.endQuery(ext.TIME_ELAPSED_EXT);
        waiting.push(query);
        query = null;
      }
      while (waiting.length && gl.getQueryParameter(waiting[0], gl.QUERY_RESULT_AVAILABLE)) {
        const done = waiting.shift();
        if (!gl.getParameter(ext.GPU_DISJOINT_EXT)) {
          const time = gl.getQueryParameter(done, gl.QUERY_RESULT) / 1e6;
          this.gpu = this.gpu === null ? time : this.gpu + (time - this.gpu) * 0.05;
        }
        gl.deleteQuery(done);
      }
    }
  };
}
