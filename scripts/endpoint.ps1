# Query a temporary shared-mode render stream. No audio is captured or played.
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;

namespace Keyfac {
  [ComImport, Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IDevices {
    void EnumAudioEndpoints(int flow, int mask, out IntPtr devices);
    void GetDefaultAudioEndpoint(int flow, int role, out IDevice device);
  }
  [ComImport, Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IDevice {
    void Activate(ref Guid id, uint context, IntPtr parameters, out IClient client);
  }
  [ComImport, Guid("1CB9AD4C-DBFA-4c32-B178-C2F568A703B2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  interface IClient {
    void Initialize(int mode, uint flags, long duration, long periodicity, IntPtr format, IntPtr session);
    void GetBufferSize(out uint frames);
    void GetStreamLatency(out long latency);
    void GetCurrentPadding(out uint frames);
    void IsFormatSupported(int mode, IntPtr format, out IntPtr closest);
    void GetMixFormat(out IntPtr format);
    void GetDevicePeriod(out long period, out long minimum);
  }
  public static class Endpoint {
    public static void Probe() {
      IDevices devices = (IDevices)Activator.CreateInstance(Type.GetTypeFromCLSID(new Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")));
      IDevice device = null;
      IClient client = null;
      IntPtr format = IntPtr.Zero;
      try {
        devices.GetDefaultAudioEndpoint(0, 1, out device);
        Guid id = typeof(IClient).GUID;
        device.Activate(ref id, 23, IntPtr.Zero, out client);
        long period, minimum, latency;
        uint frames;
        client.GetMixFormat(out format);
        client.GetDevicePeriod(out period, out minimum);
        client.Initialize(0, 0, 0, 0, format, IntPtr.Zero);
        client.GetBufferSize(out frames);
        client.GetStreamLatency(out latency);
        Console.WriteLine("Default render endpoint, {0} Hz, {1} shared frames", Marshal.ReadInt32(format, 4), frames);
        Console.WriteLine("Default engine period {0} ms, minimum device period {1} ms, reported maximum stream latency {2} ms", period/10000.0, minimum/10000.0, latency/10000.0);
      } finally {
        if (format != IntPtr.Zero) Marshal.FreeCoTaskMem(format);
        if (client != null) Marshal.ReleaseComObject(client);
        if (device != null) Marshal.ReleaseComObject(device);
        Marshal.ReleaseComObject(devices);
      }
    }
  }
}
'@
[Keyfac.Endpoint]::Probe()
